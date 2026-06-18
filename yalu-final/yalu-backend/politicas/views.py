from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
from .models import Politica
from .serializers import PoliticaSerializer

class PoliticaView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        tipo = request.query_params.get('tipo')
        if tipo:
            try:
                politica = Politica.objects.get(tipo=tipo)
                return Response(PoliticaSerializer(politica).data)
            except Politica.DoesNotExist:
                return Response({'error': 'No encontrada'}, status=status.HTTP_404_NOT_FOUND)
        politicas = Politica.objects.all()
        return Response(PoliticaSerializer(politicas, many=True).data)
