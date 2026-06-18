from rest_framework import serializers
from .models import Politica

class PoliticaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Politica
        fields = ['tipo', 'contenido', 'actualizado']
