from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from yalu.admin_microservicios import MicroserviciosView
from yalu.ms_proxy import ms_proxy

def home(request):
    return JsonResponse({"status": "ok", "message": "API funcionando"})

urlpatterns = [
    path('', home),
    path('admin/microservicios/', MicroserviciosView.as_view(), name='admin_microservicios'),
    re_path(r'^api/ms/(?P<service>[^/]+)/(?P<path>.*)$', ms_proxy, name='ms_proxy'),
    path('admin/', admin.site.urls),
    path('api/catalogo/', include('catalogo.urls')),
    path('api/usuarios/', include('usuarios.urls')),
    path('api/ventas/', include('ventas.urls')),
    path('api/', include('comentarios.urls')),
    path('api/trabajos/', include('trabajos.urls')),
    path('api/carrito/', include('carrito.urls')),
    path('api/mis-pedidos/', include('pedidos_tracking.urls')),
    path('api/envio/', include('envios.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
