"""
Servicio proxy que se comunica con ms-order-tracking.
NO exponer al frontend directamente.
"""
import logging
import requests
from django.conf import settings

logger = logging.getLogger(__name__)

MS_ORDER_TRACKING_URL = getattr(settings, "MS_ORDER_TRACKING_URL", "http://localhost:8082")
MS_TIMEOUT = getattr(settings, "MS_ORDER_TRACKING_TIMEOUT", 10)


def _get(path: str, **kwargs):
    url = f"{MS_ORDER_TRACKING_URL}{path}"
    try:
        resp = requests.get(url, timeout=MS_TIMEOUT, **kwargs)
        resp.raise_for_status()
        return resp.json(), resp.status_code
    except requests.Timeout:
        logger.error("ms-order-tracking timeout: GET %s", path)
        raise TimeoutError("El microservicio de tracking no respondió a tiempo.")
    except requests.HTTPError as e:
        logger.error("ms-order-tracking HTTP error: GET %s -> %s", path, e.response.status_code)
        raise


def _post(path: str, payload: dict, **kwargs):
    url = f"{MS_ORDER_TRACKING_URL}{path}"
    try:
        resp = requests.post(url, json=payload, timeout=MS_TIMEOUT, **kwargs)
        resp.raise_for_status()
        return resp.json(), resp.status_code
    except requests.Timeout:
        logger.error("ms-order-tracking timeout: POST %s", path)
        raise TimeoutError("El microservicio de tracking no respondió a tiempo.")
    except requests.HTTPError as e:
        logger.error("ms-order-tracking HTTP error: POST %s -> %s", path, e.response.status_code)
        raise


# ── Públicos ──────────────────────────────────

def get_mis_pedidos(user_id: int):
    """Devuelve lista de pedidos con tracking del usuario."""
    return _get(f"/api/orders/user/{user_id}")


def get_tracking_por_pedido(order_id: int):
    """Estado actual + historial de un pedido."""
    data, status = _get(f"/api/orders/status/{order_id}")
    history, _ = _get(f"/api/orders/history/{order_id}")
    return {"status": data, "history": history}, 200


def actualizar_estado(order_id: int, status: str, description: str = ""):
    """Admin: actualiza estado del pedido en el microservicio."""
    return _post("/api/orders/status", {
        "orderId": order_id,
        "status": status,
        "description": description,
    })


def health_check():
    return _get("/api/orders/health")
