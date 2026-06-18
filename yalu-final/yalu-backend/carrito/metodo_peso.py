def peso_total_gramos(self):
    """Suma el peso de todos los items del carrito."""
    total = 0
    for item in self.items.select_related('producto').all():
        peso_producto = item.producto.peso_gramos or 0
        total += peso_producto * item.cantidad
    return total