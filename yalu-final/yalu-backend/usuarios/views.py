# usuarios/views.py
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet

from .authentication import FirebaseAuthentication
from .models import Direccion, Rol, Usuario
from .serializers import DireccionSerializer, FirebaseLoginSerializer, UsuarioSerializer

try:
    import firebase_admin
    from firebase_admin import auth as firebase_auth
    FIREBASE_DISPONIBLE = True
except ImportError:
    FIREBASE_DISPONIBLE = False


class FirebaseLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = FirebaseLoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        token = serializer.validated_data['firebase_token']

        if not FIREBASE_DISPONIBLE:
            return Response(
                {'error': 'Firebase no configurado en el servidor'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        try:
            decoded = firebase_auth.verify_id_token(token)
        except firebase_auth.ExpiredIdTokenError:
            return Response(
                {'error': 'El token ha expirado. Vuelve a iniciar sesión.'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        except Exception:
            return Response(
                {'error': 'Token inválido o expirado'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        uid = decoded.get('uid')
        email = decoded.get('email', '')
        nombre = decoded.get('name', '')
        partes = nombre.split(' ', 1)
        nombres = partes[0] if partes else ''
        apellidos = partes[1] if len(partes) > 1 else ''

        rol_cliente, _ = Rol.objects.get_or_create(nombre='cliente')

        usuario, creado = Usuario.objects.get_or_create(
            firebase_uid=uid,
            defaults={
                'email': email,
                'nombres': nombres,
                'apellidos': apellidos,
                'rol': rol_cliente,
            }
        )

        if not usuario.estado:
            return Response(
                {'error': 'Tu cuenta está desactivada.', 'estado': False},
                status=status.HTTP_403_FORBIDDEN
            )

        return Response({
            'usuario': UsuarioSerializer(usuario, context={'request': request}).data,
            'creado': creado
        }, status=status.HTTP_200_OK)


class PerfilView(APIView):
    authentication_classes = [FirebaseAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UsuarioSerializer(request.user, context={'request': request})
        return Response(serializer.data)

    def patch(self, request):
        datos_permitidos = {
            key: request.data[key]
            for key in ('nombres', 'apellidos', 'alias', 'telefono')
            if key in request.data
        }

        tiene_foto_nueva = 'foto' in request.data
        if tiene_foto_nueva:
            foto = request.data['foto']
            if foto.size > 5 * 1024 * 1024:
                return Response(
                    {'foto': 'La imagen no debe superar 5MB.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            datos_permitidos['foto'] = foto

        serializer = UsuarioSerializer(
            request.user,
            data=datos_permitidos,
            partial=True,
            context={'request': request}
        )
        if serializer.is_valid():
            usuario = serializer.save()
            # Optimizar en background con Huey
            if tiene_foto_nueva:
                from core.utils import optimizar_foto_perfil_async
                optimizar_foto_perfil_async(usuario.id)
            return Response(
                UsuarioSerializer(usuario, context={'request': request}).data
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DireccionViewSet(ModelViewSet):
    serializer_class = DireccionSerializer
    authentication_classes = [FirebaseAuthentication]
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Direccion.objects.filter(usuario=self.request.user)

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)


class DesactivarCuentaView(APIView):
    authentication_classes = [FirebaseAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        usuario = request.user
        usuario.estado = False
        usuario.save()
        return Response(
            {'message': 'Cuenta desactivada correctamente'},
            status=status.HTTP_200_OK
        )


class FirebaseReactivacionAuthentication(FirebaseAuthentication):
    def authenticate(self, request):
        try:
            return super().authenticate(request)
        except Exception as e:
            if 'desactivada' in str(e):
                auth_header = request.headers.get('Authorization', '')
                token = auth_header.split('Bearer ')[1].strip()
                decoded = firebase_auth.verify_id_token(token, clock_skew_seconds=10)
                usuario = Usuario.objects.get(firebase_uid=decoded.get('uid'))
                return (usuario, token)
            raise e


class ReactivarCuentaView(APIView):
    authentication_classes = [FirebaseReactivacionAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        usuario = request.user
        if usuario.estado:
            return Response(
                {'message': 'La cuenta ya se encuentra activa'},
                status=status.HTTP_400_BAD_REQUEST
            )
        usuario.estado = True
        usuario.save()
        return Response(
            {'message': 'Cuenta activada exitosamente'},
            status=status.HTTP_200_OK
        )


class SolicitarEliminacionView(APIView):
    authentication_classes = [FirebaseAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        usuario = request.user
        if usuario.pendiente_eliminacion:
            dias_restantes = 30 - (timezone.now() - usuario.fecha_eliminacion_solicitada).days
            return Response(
                {'error': 'Ya tienes una solicitud pendiente.', 'dias_restantes': max(dias_restantes, 0)},
                status=status.HTTP_400_BAD_REQUEST
            )

        usuario.pendiente_eliminacion = True
        usuario.fecha_eliminacion_solicitada = timezone.now()
        usuario.estado = False
        usuario.save()
        return Response(
            {'message': 'Solicitud registrada. Tu cuenta se eliminará en 30 días.'},
            status=status.HTTP_200_OK
        )


class CancelarEliminacionView(APIView):
    authentication_classes = [FirebaseReactivacionAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        usuario = request.user
        if not usuario.pendiente_eliminacion:
            return Response(
                {'error': 'No tienes ninguna solicitud pendiente.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        usuario.pendiente_eliminacion = False
        usuario.fecha_eliminacion_solicitada = None
        usuario.estado = True
        usuario.save()
        return Response(
            {'message': 'Solicitud cancelada. Tu cuenta está activa nuevamente.'},
            status=status.HTTP_200_OK
        )


class EstadoEliminacionView(APIView):
    authentication_classes = [FirebaseReactivacionAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        usuario = request.user
        if not usuario.pendiente_eliminacion:
            return Response({'pendiente': False}, status=status.HTTP_200_OK)

        dias_transcurridos = (timezone.now() - usuario.fecha_eliminacion_solicitada).days
        dias_restantes = max(30 - dias_transcurridos, 0)
        return Response({
            'pendiente': True,
            'dias_restantes': dias_restantes,
            'fecha_eliminacion': usuario.fecha_eliminacion_solicitada + timezone.timedelta(days=30)
        }, status=status.HTTP_200_OK) 