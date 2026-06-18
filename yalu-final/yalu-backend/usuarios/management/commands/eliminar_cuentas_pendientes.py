#usuarios\management\commands\eliminar_cuentas_pendientes.py
from django.core.management.base import BaseCommand
from django.utils import timezone
from usuarios.models import Usuario

try:
    from firebase_admin import auth as firebase_auth
    FIREBASE_DISPONIBLE = True
except ImportError:
    FIREBASE_DISPONIBLE = False


class Command(BaseCommand):
    help = 'Elimina cuentas que llevan más de 30 días pendientes de eliminación'

    def handle(self, *args, **kwargs):
        limite = timezone.now() - timezone.timedelta(days=30)
        candidatos = Usuario.objects.filter(
            pendiente_eliminacion=True,
            fecha_eliminacion_solicitada__lte=limite
        )

        eliminados = 0
        errores = 0

        for usuario in candidatos:
            try:
                if FIREBASE_DISPONIBLE:
                    firebase_auth.delete_user(usuario.firebase_uid)
                usuario.delete()
                eliminados += 1
                self.stdout.write(self.style.SUCCESS(f'Eliminado: {usuario.email}'))
            except Exception as e:
                errores += 1
                self.stdout.write(self.style.ERROR(f'Error con {usuario.email}: {e}'))

        self.stdout.write(self.style.SUCCESS(f'Listo: {eliminados} eliminados, {errores} errores'))