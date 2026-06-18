# usuarios/authentication.py

from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from .models import Usuario, Rol

try:
    from firebase_admin import auth as firebase_auth
    FIREBASE_DISPONIBLE = True
except ImportError:
    FIREBASE_DISPONIBLE = False


class FirebaseAuthentication(BaseAuthentication):

    def authenticate(self, request):
        auth_header = request.headers.get('Authorization', '')

        print(f'[Auth] TODOS LOS HEADERS: {dict(request.headers)}')
        print(f'[Auth] PATH: {request.path} | header bytes: {repr(auth_header[:80])}')

        if not auth_header.startswith('Bearer '):
            print(f'[Auth] NO startswith Bearer, header fue: "{auth_header[:80]}"')
            return None

        token = auth_header.split('Bearer ')[1].strip()

        if not token:
            return None

        if not FIREBASE_DISPONIBLE:
            raise AuthenticationFailed(
                'Firebase no está configurado en el servidor.'
            )

        try:
            decoded = firebase_auth.verify_id_token(token, clock_skew_seconds=10)
            print(f'[Auth] token válido, uid: {decoded.get("uid")}')

        except firebase_auth.RevokedIdTokenError:
            print('[Auth] token revocado')
            raise AuthenticationFailed('Token revocado.')

        except firebase_auth.CertificateFetchError:
            print('[Auth] error al obtener certificados de Firebase')
            raise AuthenticationFailed('Error de certificados.')

        except firebase_auth.ExpiredIdTokenError:
            print('[Auth] token expirado')
            raise AuthenticationFailed('Token expirado.')

        except firebase_auth.InvalidIdTokenError as e:
            print(f'[Auth] token inválido DETALLE: {e}')
            raise AuthenticationFailed('Token inválido.')

        except Exception as e:
            print(f'[Auth] error inesperado: {type(e).__name__}: {e}')
            raise AuthenticationFailed(
                'No se pudo verificar el token.'
            )

        uid = decoded.get('uid')
        email = decoded.get('email', '')
        nombre = decoded.get('name', '') or ''

        partes = nombre.split(' ', 1)

        rol_cliente, _ = Rol.objects.get_or_create(
            nombre='cliente'
        )

        # Se obtiene o crea el usuario
        usuario, _ = Usuario.objects.get_or_create(
            firebase_uid=uid,
            defaults={
                'email': email,
                'nombres': partes[0] if partes else '',
                'apellidos': partes[1] if len(partes) > 1 else '',
                'rol': rol_cliente,
            }
        )

        # NUEVA VALIDACIÓN: Bloquear el acceso si el usuario está desactivado
        if not usuario.estado:
            print(f'[Auth] Intento de login rechazado: Cuenta desactivada para el UID {uid}')
            raise AuthenticationFailed('Esta cuenta ha sido desactivada.')

        return (usuario, token)

    def authenticate_header(self, request):
        return 'Bearer realm="api"'