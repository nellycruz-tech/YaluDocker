from django.urls import path
from .views import (
    CalcularEnvioDesdeCarritoView,
    CatalogoOficinasView,
    CatalogoDestinosView,
    ConfiguracionEnvioView,
)

urlpatterns = [
    path("calcular/", CalcularEnvioDesdeCarritoView.as_view(), name="calcular-envio"),
    path("oficinas/", CatalogoOficinasView.as_view(), name="oficinas"),
    path("destinos/", CatalogoDestinosView.as_view(), name="destinos"),
    path("configuracion/", ConfiguracionEnvioView.as_view(), name="configuracion-envio"),
]