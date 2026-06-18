from django.urls import path
from .views import CarritoView

urlpatterns = [
    path('', CarritoView.as_view(), name='carrito'),
    path('actualizar/', CarritoView.as_view(), name='carrito-actualizar'),
]
