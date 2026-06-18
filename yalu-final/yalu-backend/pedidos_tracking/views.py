import logging
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, IsAdminUser

from ventas.models import Pedido
from .serializers import (
    PedidoConTrackingSerializer,
    ActualizarEstadoSerializer,
)
from . import services

logger = logging.getLogger(__name__)


class MisPedidosView(APIView):
    """GET /api/mis-pedidos/ — Lista de pedidos del usuario autenticado con tracking."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            pedidos = Pedido.objects.filter(usuario=request.user).prefetch_related('detalles__producto')

            # Obtener tracking por cada pedido (en paralelo sería mejor, aquí simple)
            tracking_map = {}
            for pedido in pedidos:
                try:
                    data, _ = services.get_tracking_por_pedido(pedido.id)
                    tracking_map[pedido.id] = data
                except Exception as e:
                    logger.warning("No se pudo obtener tracking para pedido %s: %s", pedido.id, e)
                    tracking_map[pedido.id] = None

            serializer = PedidoConTrackingSerializer(
                pedidos, many=True,
                context={'request': request, 'tracking_map': tracking_map}
            )
            return Response(serializer.data)

        except TimeoutError as e:
            return Response(
                {'error': str(e), 'pedidos': []},
                status=status.HTTP_504_GATEWAY_TIMEOUT
            )
        except Exception as e:
            logger.error("Error en MisPedidosView: %s", e, exc_info=True)
            return Response(
                {'error': 'Error interno del servidor.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class TrackingPedidoView(APIView):
    """GET /api/mis-pedidos/<order_id>/tracking/ — Tracking detallado de un pedido."""
    permission_classes = [IsAuthenticated]

    def get(self, request, order_id):
        try:
            # Verificar que el pedido pertenezca al usuario
            pedido = Pedido.objects.get(id=order_id, usuario=request.user)
        except Pedido.DoesNotExist:
            return Response({'error': 'Pedido no encontrado.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            data, _ = services.get_tracking_por_pedido(pedido.id)
            return Response(data)
        except TimeoutError as e:
            return Response({'error': str(e)}, status=status.HTTP_504_GATEWAY_TIMEOUT)
        except Exception as e:
            logger.error("Error en TrackingPedidoView: %s", e, exc_info=True)
            return Response({'error': 'Error al obtener tracking.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ActualizarEstadoPedidoView(APIView):
    """PATCH /api/mis-pedidos/admin/actualizar-estado/ — Admin actualiza estado."""
    permission_classes = [IsAdminUser]

    def patch(self, request):
        serializer = ActualizarEstadoSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        try:
            result, _ = services.actualizar_estado(
                order_id=data['order_id'],
                status=data['status'],
                description=data.get('description', ''),
            )
            return Response(result)
        except TimeoutError as e:
            return Response({'error': str(e)}, status=status.HTTP_504_GATEWAY_TIMEOUT)
        except Exception as e:
            logger.error("Error en ActualizarEstadoPedidoView: %s", e, exc_info=True)
            return Response({'error': 'Error al actualizar estado.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class HealthTrackingView(APIView):
    """GET /api/mis-pedidos/health/ — Healthcheck del microservicio."""
    permission_classes = []

    def get(self, request):
        try:
            data, _ = services.health_check()
            return Response({'status': 'ok', 'ms': data})
        except Exception as e:
            return Response({'status': 'error', 'detail': str(e)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
