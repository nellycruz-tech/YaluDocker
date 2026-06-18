from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from .models import Carrito, CarritoItem


class CarritoItemInline(TabularInline):
    model = CarritoItem
    extra = 0
    readonly_fields = ['producto', 'variante', 'cantidad']


@admin.register(Carrito)
class CarritoAdmin(ModelAdmin):
    list_display = ['usuario', 'actualizado_en']
    search_fields = ['usuario__email', 'usuario__nombres']
    inlines = [CarritoItemInline]
