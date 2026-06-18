from django.db import models

class Politica(models.Model):
    TIPOS = [
        ('cookies', 'Política de Cookies'),
        ('terminos', 'Términos de Uso'),
        ('privacidad', 'Política de Privacidad'),
        ('footer', 'Texto del Footer'),
    ]
    tipo = models.CharField(max_length=50, choices=TIPOS, unique=True)
    contenido = models.TextField()
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Política'
        verbose_name_plural = 'Políticas'

    def __str__(self):
        return self.get_tipo_display()
