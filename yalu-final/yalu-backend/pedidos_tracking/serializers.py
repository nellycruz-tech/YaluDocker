from rest_framework import serializers
from ventas.models import Pedido, PedidoDetalle

class PedidoDetalleSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    producto_imagen = serializers.SerializerMethodField()
    variante_nombre = serializers.SerializerMethodField()

    class Meta:
        model = PedidoDetalle
        fields = [
            'id', 'producto', 'producto_nombre', 'producto_imagen',
            'variante', 'variante_nombre', 'cantidad',
            'precio_unitario', 'subtotal',
        ]

    def get_producto_imagen(self, obj):
        request = self.context.get('request')
        primera = obj.producto.imagenes.order_by('orden').first()
        if primera and primera.imagen:
            url = primera.imagen.url
            return request.build_absolute_uri(url) if request else url
        return None

    def get_variante_nombre(self, obj):
        if obj.variante:
            return str(obj.variante)
        return None


class PedidoConTrackingSerializer(serializers.ModelSerializer):
    detalles = PedidoDetalleSerializer(many=True, read_only=True)
    tracking = serializers.SerializerMethodField()

    class Meta:
        model = Pedido
        fields = [
            'id', 'codigo', 'estado', 'subtotal', 'descuento',
            'costo_envio', 'total', 'metodo_entrega', 'observacion',
            'fecha', 'detalles', 'tracking',
        ]

    def get_tracking(self, obj):
        return self.context.get('tracking_map', {}).get(obj.id)


class ActualizarEstadoSerializer(serializers.Serializer):
    STATUS_CHOICES = [
        'PENDING', 'PAID', 'PREPARING', 'READY',
        'DISPATCHED', 'ON_THE_WAY', 'NEARBY', 'DELIVERED', 'CANCELLED',
    ]
    order_id    = serializers.IntegerField()
    status      = serializers.ChoiceField(choices=STATUS_CHOICES)
    description = serializers.CharField(required=False, allow_blank=True, default='')
