from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import ConfiguracionEnvio, OficinaSerpost


@admin.register(OficinaSerpost)
class OficinaSerpostAdmin(ModelAdmin):
    """
    Solo lectura. Las oficinas vienen de Serpost API.
    NO se pueden crear, editar ni eliminar desde el admin.
    Solo se actualizan via: python manage.py sync_oficinas_serpost
    """
    list_display = ("codigo", "descripcion", "departamento", "provincia", "distrito", "actualizado_en")
    search_fields = ("codigo", "descripcion", "departamento", "provincia", "distrito")
    list_filter = ("departamento", "provincia")
    ordering = ["descripcion"]
    
    # BLOQUEAR TODO
    def has_add_permission(self, request):
        return False
    
    def has_change_permission(self, request, obj=None):
        return False
    
    def has_delete_permission(self, request, obj=None):
        return False
    
    # Opcional: quitar el botón de "Guardar" en la vista de detalle
    def changeform_view(self, request, object_id=None, form_url="", extra_context=None):
        extra_context = extra_context or {}
        extra_context["show_save"] = False
        extra_context["show_save_and_continue"] = False
        extra_context["show_delete"] = False
        return super().changeform_view(request, object_id, form_url, extra_context)


@admin.register(ConfiguracionEnvio)
class ConfiguracionEnvioAdmin(ModelAdmin):
    list_display = ("nombre", "oficina", "activa", "actualizado_en")
    list_editable = ("activa",)
    search_fields = ("nombre", "oficina__descripcion", "oficina__codigo")
    autocomplete_fields = ["oficina"]
    readonly_fields = ("creado_en", "actualizado_en")
    
    fieldsets = (
        (None, {
            "fields": ("nombre", "activa")
        }),
        ("Oficina Serpost de Origen", {
            "fields": ("oficina",),
            "description": "Busca y selecciona la oficina Serpost. Escribe el nombre de la ciudad o código."
        }),
        ("Metadatos", {
            "fields": ("creado_en", "actualizado_en"),
            "classes": ("collapse",)
        }),
    )