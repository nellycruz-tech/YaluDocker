from django.contrib import admin
from .models import Politica

@admin.register(Politica)
class PoliticaAdmin(admin.ModelAdmin):
    list_display = ['tipo', 'actualizado']
    readonly_fields = ['actualizado']
