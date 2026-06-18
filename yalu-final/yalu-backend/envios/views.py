"""
Views para cálculo de envíos con Serpost en Yalu.
"""

import logging
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from carrito.models import Carrito
from .models import ConfiguracionEnvio
from .services.serpost_service import serpost

logger = logging.getLogger(__name__)


def detectar_tipo_contenido(peso_gramos):
    """Detecta tipo de contenido y dimensiones según peso."""
    if peso_gramos <= 20:
        return {"tipo": "carta", "label": "Carta", "ancho": 0, "largo": 0, "alto": 0}
    elif peso_gramos <= 500:
        return {"tipo": "paquete", "label": "Paquete pequeño", "ancho": 15, "largo": 20, "alto": 10}
    elif peso_gramos <= 2000:
        return {"tipo": "paquete", "label": "Paquete", "ancho": 20, "largo": 30, "alto": 15}
    else:
        return {"tipo": "paquete", "label": "Encomienda", "ancho": 30, "largo": 40, "alto": 25}


class CalcularEnvioDesdeCarritoView(APIView):
    """
    POST /api/envio/calcular/
    
    El backend calcula TODO:
    - Peso total desde el carrito del usuario
    - Tipo de contenido según peso
    - Busca destino en Serpost según ubicación Yalu
    - Llama a Serpost y devuelve tarifas
    
    Body: {
        "departamento": "LA LIBERTAD",
        "provincia": "TRUJILLO",
        "distrito": "VICTOR LARCO HERRERA",
        "internacional": false
    }
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        data = request.data
        depto = data.get("departamento", "").strip().upper()
        prov = data.get("provincia", "").strip().upper()
        dist = data.get("distrito", "").strip().upper()
        es_internacional = data.get("internacional", False)

        # Validar configuración de origen
        config = ConfiguracionEnvio.get_activa()
        if not config or not config.oficina:
            logger.error("No hay ConfiguracionEnvio activa con oficina válida")
            return Response(
                {"success": False, "error": "No hay punto de envío configurado. Contacta al administrador."},
                status=500
            )

        # Validar ubicación
        if not depto or not prov or not dist:
            return Response(
                {"success": False, "error": "departamento, provincia y distrito son requeridos"},
                status=400
            )

        # Obtener carrito y calcular peso
        try:
            carrito = Carrito.objects.get(usuario=request.user)
            peso_gramos = carrito.peso_total_gramos()
        except Carrito.DoesNotExist:
            peso_gramos = 0

        if peso_gramos == 0:
            return Response(
                {"success": False, "error": "Tu carrito está vacío o los productos no tienen peso registrado"},
                status=400
            )

        # Detectar tipo de contenido
        tipo_info = detectar_tipo_contenido(peso_gramos)

        # Buscar destino en Serpost
        if es_internacional:
            destino = serpost.buscar_destino_internacional(f"{depto} {prov} {dist}")
        else:
            # Buscar con estrategia de matching
            destinos = serpost.get_destinos_nacional()
            mejor_destino = None
            mejor_score = -1

            for d in destinos:
                desc = d["descripcion"].upper()
                partes = [p.strip() for p in desc.split("/")]
                if len(partes) != 3:
                    continue
                
                d_depto, d_prov, d_dist = partes
                score = 0

                # Match departamento
                if d_depto == depto:
                    score += 100
                elif depto in d_depto or d_depto in depto:
                    score += 50

                # Match provincia
                if d_prov == prov:
                    score += 100
                elif prov in d_prov or d_prov in prov:
                    score += 50

                # Match distrito
                if d_dist == dist:
                    score += 100
                elif dist in d_dist or d_dist in dist:
                    score += 50

                if score > mejor_score:
                    mejor_score = score
                    mejor_destino = d

            destino = mejor_destino if mejor_score >= 150 else None

        if not destino:
            return Response(
                {"success": False, "error": f"No se encontró destino para: {depto} / {prov} / {dist}"},
                status=404
            )

        # Calcular tarifas con Serpost
        try:
            tarifas = serpost.calcular_todas_nacional(
                peso_gramos=peso_gramos,
                codigo_origen=config.oficina_codigo,
                codigo_destino=destino["codigo"],
            )
        except Exception as e:
            logger.error("Error calculando tarifas Serpost: %s", e, exc_info=True)
            return Response({"success": False, "error": str(e)}, status=500)

        tarifas_dict = [t.to_dict() for t in tarifas]

        return Response({
            "success": True,
            "peso_total_gramos": peso_gramos,
            "peso_total_kg": round(peso_gramos / 1000, 2),
            "tipo_contenido": tipo_info,
            "origen": {
                "codigo": config.oficina_codigo,
                "descripcion": config.oficina_descripcion,
            },
            "destino": destino,
            "tarifas": tarifas_dict,
            "mejor_tarifa": tarifas_dict[0] if tarifas_dict else None,
            "total_opciones": len(tarifas_dict),
        })


class CatalogoOficinasView(APIView):
    """GET /api/envio/oficinas/?q=lima"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        query = request.GET.get("q", "").lower()
        oficinas = serpost.get_oficinas()
        if query:
            oficinas = [o for o in oficinas if query in o["descripcion"].lower()]
        return Response({"success": True, "total": len(oficinas), "oficinas": oficinas[:50]})


class CatalogoDestinosView(APIView):
    """GET /api/envio/destinos/?q=arequipa&tipo=nacional"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        query = request.GET.get("q", "").lower()
        tipo = request.GET.get("tipo", "nacional")
        destinos = serpost.get_destinos_internacional() if tipo == "internacional" else serpost.get_destinos_nacional()
        if query:
            destinos = [d for d in destinos if query in d["descripcion"].lower()]
        return Response({"success": True, "total": len(destinos), "destinos": destinos[:50]})


class ConfiguracionEnvioView(APIView):
    """
    GET /api/envio/configuracion/
    Devuelve la configuración activa.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        config = ConfiguracionEnvio.get_activa()
        if not config:
            return Response(
                {"success": False, "error": "No hay configuración de envío activa"},
                status=404
            )
        return Response({
            "success": True,
            "configuracion": {
                "nombre": config.nombre,
                "oficina_codigo": config.oficina_codigo,
                "oficina_descripcion": config.oficina_descripcion,
            }
        })