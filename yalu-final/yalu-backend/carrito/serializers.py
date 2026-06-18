from rest_framework import serializers
from .models import Carrito, CarritoItem


class CarritoItemSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    producto_precio = serializers.DecimalField(source='producto.precio', max_digits=10, decimal_places=2, read_only=True)
    producto_imagen = serializers.SerializerMethodField()
    producto_peso_gramos = serializers.IntegerField(source='producto.peso_gramos', read_only=True)

    def get_producto_imagen(self, obj):
        request = self.context.get('request')

        if obj.variante and hasattr(obj.variante, 'imagen') and obj.variante.imagen:
            url = obj.variante.imagen.url
            return request.build_absolute_uri(url) if request else url

        imagen_obj = obj.producto.imagenes.filter(es_principal=True).first() or obj.producto.imagenes.first()
        if not imagen_obj:
            return None

        url = imagen_obj.imagen.url
        return request.build_absolute_uri(url) if request else url

    class Meta:
        model = CarritoItem
        fields = [
            'producto', 
            'variante', 
            'cantidad', 
            'producto_nombre', 
            'producto_precio', 
            'producto_imagen',
            'producto_peso_gramos',
        ]


class CarritoSerializer(serializers.ModelSerializer):
    items = CarritoItemSerializer(many=True, read_only=True)
    peso_total_gramos = serializers.IntegerField(read_only=True)  # ← SIN source, es el mismo nombre

    class Meta:
        model = Carrito
        fields = ['items', 'peso_total_gramos', 'actualizado_en']