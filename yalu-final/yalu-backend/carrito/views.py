from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from usuarios.authentication import FirebaseAuthentication
from .models import Carrito, CarritoItem
from .serializers import CarritoSerializer


class CarritoView(APIView):
    authentication_classes = [FirebaseAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        carrito, _ = Carrito.objects.get_or_create(usuario=request.user)
        return Response(CarritoSerializer(carrito, context={'request': request}).data)

    def post(self, request):
        carrito, _ = Carrito.objects.get_or_create(usuario=request.user)
        carrito.items.all().delete()
        items = request.data.get('items', [])
    
        if len(items) > 50:
            return Response({'error': 'Demasiados items'}, status=400)
    
        for item in items:
            cantidad = item.get('cantidad', 1)
            if not isinstance(cantidad, int) or cantidad < 1 or cantidad > 100:
                return Response({'error': f'Cantidad inválida: {cantidad}'}, status=400)
    
            from catalogo.models import Producto
            if not Producto.objects.filter(id=item.get('producto_id'), activo=True).exists():
                return Response({'error': f"Producto {item.get('producto_id')} no válido"}, status=400)
    
            CarritoItem.objects.create(
                carrito=carrito,
                producto_id=item['producto_id'],
                variante_id=item.get('variante_id'),
                cantidad=cantidad,
            )
        return Response({'status': 'ok'})