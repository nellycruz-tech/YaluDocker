from django.db import models


class OficinaSerpost(models.Model):
    """
    Cache local de oficinas Serpost para autocomplete en el admin.
    Se sincroniza con: python manage.py sync_oficinas_serpost
    """
    codigo = models.CharField(max_length=20, db_index=True)  # ← SIN unique=True
    descripcion = models.CharField(max_length=200, unique=True, db_index=True)  # ← ESTO sí es único
    departamento = models.CharField(max_length=100, blank=True)
    provincia = models.CharField(max_length=100, blank=True)
    distrito = models.CharField(max_length=100, blank=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Oficina Serpost"
        verbose_name_plural = "Oficinas Serpost"
        ordering = ["descripcion"]

    def __str__(self):
        return self.descripcion


class ConfiguracionEnvio(models.Model):
    nombre = models.CharField(max_length=100, default="Configuración principal")
    oficina = models.ForeignKey(
        OficinaSerpost,
        on_delete=models.PROTECT,
        related_name="configuraciones",
        help_text="Oficina Serpost desde donde saldrán los envíos"
    )
    activa = models.BooleanField(default=True, help_text="Solo una configuración puede estar activa")
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Configuración de Envío"
        verbose_name_plural = "Configuraciones de Envío"

    def __str__(self):
        return f"{self.nombre} — {self.oficina.descripcion if self.oficina else 'Sin oficina'}"

    def save(self, *args, **kwargs):
        if self.activa:
            ConfiguracionEnvio.objects.filter(activa=True).update(activa=False)
        super().save(*args, **kwargs)

    @classmethod
    def get_activa(cls):
        try:
            return cls.objects.select_related("oficina").get(activa=True)
        except cls.DoesNotExist:
            return None

    @property
    def oficina_codigo(self):
        return self.oficina.codigo if self.oficina else None

    @property
    def oficina_descripcion(self):
        return self.oficina.descripcion if self.oficina else None