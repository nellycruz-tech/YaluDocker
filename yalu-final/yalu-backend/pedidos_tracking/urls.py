from django.urls import path
from .views import (
    MisPedidosView,
    TrackingPedidoView,
    ActualizarEstadoPedidoView,
    HealthTrackingView,
)

urlpatterns = [
    path('',                           MisPedidosView.as_view(),            name='mis-pedidos'),
    path('<int:order_id>/tracking/',   TrackingPedidoView.as_view(),        name='tracking-pedido'),
    path('admin/actualizar-estado/',   ActualizarEstadoPedidoView.as_view(), name='actualizar-estado'),
    path('health/',                    HealthTrackingView.as_view(),        name='tracking-health'),
]
