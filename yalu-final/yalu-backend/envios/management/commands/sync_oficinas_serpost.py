from django.core.management.base import BaseCommand
from envios.models import OficinaSerpost
from envios.services.serpost_service import serpost


class Command(BaseCommand):
    help = "Sincroniza las oficinas Serpost desde la API hacia la base de datos local"

    def handle(self, *args, **options):
        self.stdout.write("Obteniendo oficinas desde Serpost API...")
        
        try:
            oficinas = serpost.get_oficinas()
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"Error obteniendo oficinas: {e}"))
            return
        
        self.stdout.write(f"Total oficinas en API: {len(oficinas)}")
        
        # Borrar todo lo anterior para evitar duplicados y fantasmas
        OficinaSerpost.objects.all().delete()
        self.stdout.write("Oficinas anteriores eliminadas.")
        
        a_crear = []
        for o in oficinas:
            descripcion = o.get("descripcion", "")
            partes = descripcion.split(" / ")
            
            a_crear.append(OficinaSerpost(
                codigo=o.get("codigo", ""),
                descripcion=descripcion,
                departamento=partes[0] if len(partes) > 0 else "",
                provincia=partes[1] if len(partes) > 1 else "",
                distrito=partes[2] if len(partes) > 2 else "",
            ))
        
        # bulk_create es mucho más rápido que 1,800 insert individuales
        OficinaSerpost.objects.bulk_create(a_crear, batch_size=500)
        
        total = OficinaSerpost.objects.count()
        self.stdout.write(self.style.SUCCESS(
            f"Sincronización completa: {total} oficinas en la base de datos."
        ))