# usuarios/urls.py

from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import (
    FirebaseLoginView, 
    PerfilView, 
    DireccionViewSet,
    DesactivarCuentaView, 
    ReactivarCuentaView,
    SolicitarEliminacionView, 
    CancelarEliminacionView, 
    EstadoEliminacionView
)

router = DefaultRouter()
router.register('direcciones', DireccionViewSet, basename='direccion')

urlpatterns = [
    # --- Autenticación y Perfil ---
    path('login/', FirebaseLoginView.as_view(), name='firebase-login'),
    path('perfil/', PerfilView.as_view(), name='perfil'),
    
    # --- Gestión de Estado de Cuenta ---
    path('desactivar/', DesactivarCuentaView.as_view(), name='desactivar-cuenta'),
    path('reactivar/', ReactivarCuentaView.as_view(), name='reactivar-cuenta'),
    
    # --- Ciclo de Eliminación (30 días) ---
    path('solicitar-eliminacion/', SolicitarEliminacionView.as_view(), name='solicitar-eliminacion'),
    path('cancelar-eliminacion/', CancelarEliminacionView.as_view(), name='cancelar-eliminacion'),
    path('estado-eliminacion/', EstadoEliminacionView.as_view(), name='estado-eliminacion'),
] + router.urls