from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import Pedido, PedidoDetalle, Pago, Comprobante


class PedidoDetalleInline(admin.TabularInline):
    model = PedidoDetalle
    extra = 0
    readonly_fields = ['producto', 'variante', 'cantidad', 'precio_unitario', 'subtotal']


class PagoInline(admin.StackedInline):
    model = Pago
    readonly_fields = ['metodo_pago', 'estado', 'monto', 'referencia_transaccion', 'created_at']


class ComprobanteInline(admin.StackedInline):
    model = Comprobante
    readonly_fields = ['tipo', 'serie', 'numero', 'estado_sunat', 'emitido_en']


@admin.register(Pedido)
class PedidoAdmin(ModelAdmin):
    list_display = ['codigo', 'usuario', 'estado', 'total', 'metodo_entrega', 'fecha']
    list_filter = ['estado', 'metodo_entrega', 'fecha']
    search_fields = ['codigo', 'cliente_nombre', 'cliente_dni', 'usuario__email']
    inlines = [PedidoDetalleInline, PagoInline, ComprobanteInline]
    
    # Campos de cliente y courier: solo lectura
    readonly_fields = [
        'cliente_nombre', 'cliente_dni', 'cliente_correo',
        'peso_total_kg', 'dimensiones', 
        'tipo_servicio_courier', 'tipo_envio_courier',
        'oficina_origen_codigo', 'oficina_destino_codigo', 'oficina_destino_descripcion',
        'subtotal', 'descuento', 'costo_envio', 'comision_pasarela', 'total',
        'codigo', 'fecha',
    ]
    
    fieldsets = (
        ('Cliente', {
            'fields': ('usuario', 'cliente_nombre', 'cliente_dni', 'cliente_correo')
        }),
        ('Pedido', {
            'fields': ('codigo', 'estado', 'subtotal', 'descuento', 'costo_envio', 'comision_pasarela', 'total', 'metodo_entrega', 'observacion', 'fecha')
        }),
        ('Envío Courier', {
            'fields': ('peso_total_kg', 'dimensiones', 'tipo_servicio_courier', 'tipo_envio_courier', 'oficina_origen_codigo', 'oficina_destino_codigo', 'oficina_destino_descripcion'),
        }),
    )


@admin.register(Pago)
class PagoAdmin(ModelAdmin):
    list_display = ['pedido', 'metodo_pago', 'estado', 'monto', 'created_at']
    readonly_fields = ['pedido', 'metodo_pago', 'estado', 'monto', 'referencia_transaccion', 'created_at']


@admin.register(Comprobante)
class ComprobanteAdmin(ModelAdmin):
    list_display = ['pedido', 'tipo', 'serie', 'numero', 'estado_sunat']
    readonly_fields = ['pedido', 'tipo', 'serie', 'numero', 'estado_sunat', 'emitido_en']