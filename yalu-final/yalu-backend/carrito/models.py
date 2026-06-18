from django.db import models
from usuarios.models import Usuario
from catalogo.models import Producto, ProductoVariante


class Carrito(models.Model):
    usuario = models.OneToOneField(Usuario, on_delete=models.CASCADE, related_name="carrito")
    actualizado_en = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Carrito de {self.usuario}"

    def peso_total_gramos(self):
        """Suma el peso de todos los items del carrito."""
        total = 0
        for item in self.items.select_related('producto').all():
            peso_producto = item.producto.peso_gramos or 0
            total += peso_producto * item.cantidad
        return total

    class Meta:
        verbose_name = "Carrito"
        verbose_name_plural = "Carritos"


class CarritoItem(models.Model):
    carrito = models.ForeignKey(Carrito, on_delete=models.CASCADE, related_name="items")
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE)
    variante = models.ForeignKey(ProductoVariante, on_delete=models.SET_NULL, null=True, blank=True)
    cantidad = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.cantidad}x {self.producto.nombre}"

    class Meta:
        verbose_name = "Item de carrito"
        verbose_name_plural = "Items de carrito"
        unique_together = ('carrito', 'producto', 'variante')
