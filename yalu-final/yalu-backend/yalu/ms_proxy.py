import requests
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt

MS_URLS = {
    'inventory': 'http://yalu-ms-inventory:8084/api/inventory',
    'billing':   'http://yalu-ms-billing:8083/api/billing',
    'orders':    'http://yalu-ms-order-tracking:8082/api/orders',
}

@csrf_exempt
def ms_proxy(request, service, path=''):
    base = MS_URLS.get(service)
    if not base:
        return JsonResponse({'error': 'servicio no encontrado'}, status=404)
    url = f"{base}/{path}".rstrip('/')
    try:
        resp = requests.request(
            method=request.method,
            url=url,
            headers={'Content-Type': 'application/json'},
            data=request.body if request.method in ['POST', 'PUT', 'PATCH'] else None,
            timeout=10,
        )
        return HttpResponse(resp.content, status=resp.status_code, content_type='application/json')
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=503)
