"""
Servicio de integración con Serpost para Yalu.
"""

import requests
from typing import List, Dict, Optional
from dataclasses import dataclass, asdict
from functools import lru_cache

BASE_URL = "https://webservice.serpost.com.pe/Ws_Api_Movil_Des"

HEADERS = {
    "Content-Type": "application/x-www-form-urlencoded",
    "Origin": "https://www.serpost.com.pe",
    "Referer": "https://www.serpost.com.pe/Cliente/CalculadoraTarifa",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
}


@dataclass
class TarifaEnvio:
    tipo_servicio: str
    tipo_envio: str
    importe: float
    tiempo_entrega: Optional[str] = None
    tipo_certificado: Optional[str] = None
    clase: Optional[str] = None
    rango_peso: Optional[str] = None

    def to_dict(self) -> dict:
        return {k: v for k, v in asdict(self).items() if v is not None}


class SerpostService:
    """Servicio para calcular tarifas de envío con Serpost."""

    def __init__(self, timeout: int = 10):
        self.timeout = timeout
        self.session = requests.Session()
        self.session.headers.update(HEADERS)

    @lru_cache(maxsize=1)
    def get_oficinas(self) -> List[Dict]:
        resp = self.session.get(f"{BASE_URL}/CalculadoraTarifa/GetOficinas", timeout=self.timeout)
        resp.raise_for_status()
        return resp.json()

    @lru_cache(maxsize=1)
    def get_destinos_nacional(self) -> List[Dict]:
        resp = self.session.get(f"{BASE_URL}/CalculadoraTarifa/GetDestinosNacional", timeout=self.timeout)
        resp.raise_for_status()
        return resp.json()

    @lru_cache(maxsize=1)
    def get_destinos_internacional(self) -> List[Dict]:
        resp = self.session.get(f"{BASE_URL}/CalculadoraTarifa/GetDestinosInternacional", timeout=self.timeout)
        resp.raise_for_status()
        return resp.json()

    def buscar_oficina(self, query: str) -> Optional[Dict]:
        query = query.lower()
        for o in self.get_oficinas():
            if query in o["descripcion"].lower():
                return o
        return None

    def buscar_destino_nacional(self, query: str) -> Optional[Dict]:
        query = query.lower()
        for d in self.get_destinos_nacional():
            if query in d["descripcion"].lower():
                return d
        return None

    def buscar_destino_internacional(self, query: str) -> Optional[Dict]:
        query = query.lower()
        for d in self.get_destinos_internacional():
            if query in d["descripcion"].lower():
                return d
        return None

    def calcular_nacional(self, peso_gramos: int, codigo_origen: str, codigo_destino: str,
                          tipo_contenido: str = "paquete", ancho: int = 20, largo: int = 30, alto: int = 15) -> List[TarifaEnvio]:
        payload = {
            "content_type": tipo_contenido,
            "shipping_weight": str(peso_gramos),
            "origin_office": str(codigo_origen),
            "national_destination": str(codigo_destino),
            "package_width": str(ancho),
            "package_length": str(largo),
            "package_height": str(alto),
        }
        resp = self.session.post(f"{BASE_URL}/CalculadoraTarifa/CalcularTarifaNacional", data=payload, timeout=self.timeout)
        resp.raise_for_status()
        return self._parsear(resp.json())

    def calcular_todas_nacional(self, peso_gramos: int, codigo_origen: str, codigo_destino: str,
                                 ancho: int = 20, largo: int = 30, alto: int = 15) -> List[TarifaEnvio]:
        """Obtiene máximas opciones probando múltiples content_type."""
        tipos = ["carta", "paquete", "documento", "mercancia"]
        vistas = set()
        todas = []
        for tipo in tipos:
            try:
                tarifas = self.calcular_nacional(peso_gramos, codigo_origen, codigo_destino, tipo, ancho, largo, alto)
                for t in tarifas:
                    clave = f"{t.tipo_servicio}|{t.tipo_envio}|{t.importe}"
                    if clave not in vistas:
                        vistas.add(clave)
                        todas.append(t)
            except:
                pass
        return sorted(todas, key=lambda t: t.importe)

    def _parsear(self, data: List[Dict]) -> List[TarifaEnvio]:
        return [
            TarifaEnvio(
                tipo_servicio=item.get("tipoServicio", ""),
                tipo_envio=item.get("tipoEnvio", ""),
                importe=float(item.get("importe", 0)),
                tiempo_entrega=item.get("tiempoEntrega") or None,
                tipo_certificado=item.get("tipoCertificado") or None,
                clase=item.get("clase") or None,
                rango_peso=item.get("rangoPeso") or None,
            )
            for item in data
        ]


# Singleton
serpost = SerpostService()