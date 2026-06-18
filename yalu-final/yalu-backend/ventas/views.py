import uuid
from decimal import Decimal, ROUND_HALF_UP
import requests as http_requests

from django.conf import settings
from django.db import transaction
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ReadOnlyModelViewSet

from catalogo.models import Producto, ProductoVariante
from usuarios.authentication import FirebaseAuthentication
from usuarios.models import Usuario

from .models import Comprobante, Pago, Pedido, PedidoDetalle
from .serializers import (
    CrearPedidoSerializer,
    PedidoDetalladoSerializer,
    PedidoListSerializer,
)

# Configuración de la comisión de la pasarela
COMISION_PASARELA = Decimal('0.0399') * Decimal('1.18')  # 4.71%


class PedidoViewSet(ReadOnlyModelViewSet):
    permission_classes = [AllowAny]

    def get_queryset(self):
        uid = self.request.query_params.get('uid')
        if uid:
            return Pedido.objects.filter(
                usuario__firebase_uid=uid
            ).select_related('usuario').prefetch_related('detalles', 'pago', 'comprobante')
        return Pedido.objects.none()

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PedidoDetalladoSerializer
        return PedidoListSerializer


class CrearPedidoView(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [FirebaseAuthentication]

    @transaction.atomic
    def post(self, request):
        serializer = CrearPedidoSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        if data['uid'] != request.user.firebase_uid:
            return Response({'error': 'Acceso denegado: UID no coincide'}, status=403)

        usuario = request.user
        subtotal = Decimal('0')
        items_validados = []

        for item in data['items']:
            try:
                producto = Producto.objects.get(id=item['producto_id'], activo=True)
            except Producto.DoesNotExist:
                return Response({'error': f"Producto {item['producto_id']} no encontrado"}, status=400)

            variante = None
            precio = producto.precio

            if item.get('variante_id'):
                try:
                    variante = ProductoVariante.objects.get(id=item['variante_id'], producto=producto, activo=True)
                    precio = variante.precio
                    if variante.stock < item['cantidad']:
                        return Response({'error': 'Stock insuficiente'}, status=400)
                    variante.stock -= item['cantidad']
                    variante.save()
                except ProductoVariante.DoesNotExist:
                    return Response({'error': 'Variante no encontrada'}, status=400)

            item_subtotal = precio * item['cantidad']
            subtotal += item_subtotal
            items_validados.append({
                'producto': producto, 'variante': variante,
                'cantidad': item['cantidad'], 'precio_unitario': precio, 'subtotal': item_subtotal,
            })

        descuento = data.get('descuento', Decimal('0'))
        costo_envio = data.get('costo_envio', Decimal('0'))
        
        base = subtotal - descuento + costo_envio
        comision = (base * COMISION_PASARELA).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
        total = base + comision
        
        # Datos del cliente: si vienen en el request, usarlos; si no, del perfil del usuario
        cliente_nombre = data.get('cliente_nombre', '').strip() or f"{usuario.nombres or ''} {usuario.apellidos or ''}".strip()
        cliente_dni = data.get('cliente_dni', '').strip() or (usuario.dni or '')
        cliente_correo = data.get('cliente_correo', '').strip() or (usuario.email or '')

        codigo = f"YAL-{uuid.uuid4().hex[:8].upper()}"

        # Datos del envío courier (solo si aplica)
        courier_data = {}
        if data['metodo_entrega'] == 'courier':
            courier_data = {
                'peso_total_kg': data.get('peso_total_kg', Decimal('0')),
                'dimensiones': data.get('dimensiones', ''),
                'tipo_servicio_courier': data.get('tipo_servicio_courier', ''),
                'tipo_envio_courier': data.get('tipo_envio_courier', ''),
                'oficina_origen_codigo': data.get('oficina_origen_codigo', ''),
                'oficina_destino_codigo': data.get('oficina_destino_codigo', ''),
                'oficina_destino_descripcion': data.get('oficina_destino_descripcion', ''),
            }

        pedido = Pedido.objects.create(
            usuario=usuario, 
            cliente_nombre=cliente_nombre,
            cliente_dni=cliente_dni,
            cliente_correo=cliente_correo,
            codigo=codigo, 
            estado='pendiente',
            subtotal=subtotal, 
            descuento=descuento, 
            costo_envio=costo_envio,
            comision_pasarela=comision, 
            total=total, 
            metodo_entrega=data['metodo_entrega'],
            observacion=data.get('observacion', ''),
            **courier_data
        )

        for item in items_validados:
            PedidoDetalle.objects.create(pedido=pedido, **item)

        Pago.objects.create(pedido=pedido, metodo_pago='culqi', estado='pendiente', monto=total)
        Comprobante.objects.create(pedido=pedido, tipo=data['tipo_comprobante'],
                                   serie='B001', numero=str(pedido.id).zfill(8), estado_sunat='pendiente')

        return Response(PedidoDetalladoSerializer(pedido).data, status=status.HTTP_201_CREATED)


class CalcularDesgloseView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        items = request.data.get('items', [])
        costo_envio = Decimal(str(request.data.get('costo_envio', '0')))
        descuento = Decimal(str(request.data.get('descuento', '0')))

        subtotal = Decimal('0')
        for item in items:
            try:
                producto = Producto.objects.get(id=item['producto_id'], activo=True)
                precio = producto.precio
                if item.get('variante_id'):
                    variante = ProductoVariante.objects.get(id=item['variante_id'], producto=producto, activo=True)
                    precio = variante.precio
                subtotal += precio * item['cantidad']
            except (Producto.DoesNotExist, ProductoVariante.DoesNotExist):
                continue

        base = subtotal - descuento + costo_envio
        comision = (base * COMISION_PASARELA).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
        total = base + comision

        return Response({
            'subtotal': str(subtotal),
            'descuento': str(descuento),
            'envio': str(costo_envio),
            'comision_pasarela': str(comision),
            'total': str(total),
        })


class CrearPedidoInvitadoView(APIView):
    permission_classes = [AllowAny]

    @transaction.atomic
    def post(self, request):
        nombre = request.data.get('nombre', '').strip()
        dni = request.data.get('dni', '').strip()
        correo = request.data.get('correo', '').strip()
        items = request.data.get('items', [])

        if not nombre or not dni or not correo or not items:
            return Response({'error': 'Faltan campos requeridos'}, status=400)

        subtotal = Decimal('0')
        items_validados = []

        for item in items:
            try:
                producto = Producto.objects.get(id=item['producto_id'], activo=True)
            except Producto.DoesNotExist:
                return Response({'error': f"Producto {item['producto_id']} no encontrado"}, status=400)

            precio = producto.precio
            item_subtotal = precio * item['cantidad']
            subtotal += item_subtotal
            items_validados.append({'producto': producto, 'variante': None,
                                    'cantidad': item['cantidad'], 'precio_unitario': precio, 'subtotal': item_subtotal})

        costo_envio = Decimal(str(request.data.get('costo_envio', '0')))
        descuento = Decimal(str(request.data.get('descuento', '0')))
        
        base = subtotal - descuento + costo_envio
        comision = (base * COMISION_PASARELA).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
        total = base + comision
        
        codigo = f"YAL-INV-{uuid.uuid4().hex[:8].upper()}"

        # Datos del envío courier (solo si aplica)
        metodo_entrega = request.data.get('metodo_entrega', 'courier')
        
        # Preparar datos para el courier
        courier_data = {}
        if metodo_entrega == 'courier':
            courier_data = {
                'peso_total_kg': Decimal(str(request.data.get('peso_total_kg', '0'))),
                'dimensiones': request.data.get('dimensiones', ''),
                'tipo_servicio_courier': request.data.get('tipo_servicio_courier', ''),
                'tipo_envio_courier': request.data.get('tipo_envio_courier', ''),
                'oficina_origen_codigo': request.data.get('oficina_origen_codigo', ''),
                'oficina_destino_codigo': request.data.get('oficina_destino_codigo', ''),
                'oficina_destino_descripcion': request.data.get('oficina_destino_descripcion', ''),
            }

        pedido = Pedido.objects.create(
            usuario=None, 
            cliente_nombre=nombre, 
            cliente_dni=dni, 
            cliente_correo=correo,
            codigo=codigo, 
            subtotal=subtotal, 
            descuento=descuento,
            costo_envio=costo_envio, 
            comision_pasarela=comision, 
            total=total,
            metodo_entrega=metodo_entrega,
            **courier_data
        )

        for item in items_validados:
            PedidoDetalle.objects.create(pedido=pedido, **item)

        Pago.objects.create(pedido=pedido, metodo_pago='culqi', estado='pendiente', monto=total)
        
        return Response({
            'codigo': pedido.codigo,
            'subtotal': str(subtotal),
            'envio': str(costo_envio),
            'comision_pasarela': str(comision),
            'total': str(total),
        }, status=201)


class ProcesarPagoCulqiView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        pedido_codigo = request.data.get('pedido_codigo')
        token_id = request.data.get('token_id')
        email = request.data.get('email')

        if not pedido_codigo or not token_id:
            return Response({'error': 'Datos incompletos'}, status=400)

        try:
            pedido = Pedido.objects.get(codigo=pedido_codigo)
            if pedido.estado != 'pendiente':
                return Response({'error': 'Pedido ya procesado'}, status=400)
            monto_centimos = int(pedido.total * 100)
        except Pedido.DoesNotExist:
            return Response({'error': 'Pedido no encontrado'}, status=404)

        culqi_resp = http_requests.post(
            'https://api.culqi.com/v2/charges',
            headers={'Authorization': f'Bearer {settings.CULQI_SECRET_KEY}', 'Content-Type': 'application/json'},
            json={'amount': monto_centimos, 'currency_code': 'PEN', 'email': email,
                  'source_id': token_id, 'description': f'Pago de pedido {pedido_codigo}'},
            timeout=15
        )

        culqi_data = culqi_resp.json()
        if culqi_resp.status_code != 201:
            return Response({'error': culqi_data.get('user_message', 'Error en pago')}, status=402)

        pago = Pago.objects.get(pedido=pedido)
        pago.estado = 'aprobado'
        pago.referencia_transaccion = culqi_data.get('id')
        pago.save()
        pedido.estado = 'pagado'
        pedido.save()

        return Response({'success': True}, status=200)


class ProcesarPagoYapeView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        pedido_codigo = request.data.get('pedido_codigo')
        voucher = request.FILES.get('voucher')

        if not pedido_codigo or not voucher:
            return Response({'error': 'Faltan campos: pedido_codigo, voucher'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            pedido = Pedido.objects.get(codigo=pedido_codigo)
        except Pedido.DoesNotExist:
            return Response({'error': 'Pedido no encontrado'}, status=404)

        pago, _ = Pago.objects.get_or_create(
            pedido=pedido,
            defaults={'metodo_pago': 'yape', 'monto': pedido.total, 'estado': 'pendiente'}
        )
        pago.metodo_pago = 'yape'
        pago.estado = 'pendiente_revision'
        pago.voucher = voucher
        pago.save()
        pedido.estado = 'pendiente'
        pedido.save()

        return Response({'success': True, 'mensaje': 'Voucher recibido. Tu pago está en revisión.'})


class ConfirmarPagoView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        pedido_codigo = request.data.get('pedido_codigo')
        if not pedido_codigo:
            return Response({'error': 'Falta pedido_codigo'}, status=400)

        try:
            pedido = Pedido.objects.get(codigo=pedido_codigo)
            pago = Pago.objects.get(pedido=pedido)
            return Response({'success': True, 'status': pago.estado, 'metodo': pago.metodo_pago,
                             'monto': str(pago.monto), 'pedido_codigo': pedido.codigo})
        except (Pedido.DoesNotExist, Pago.DoesNotExist):
            return Response({'error': 'Pedido o pago no encontrado'}, status=404)