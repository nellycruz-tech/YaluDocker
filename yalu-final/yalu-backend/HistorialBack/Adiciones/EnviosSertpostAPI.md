# Mapeo e Integración de API Serpost en Yalu

## Índice

1. [Descubrimiento de la API](#1-descubrimiento-de-la-api)
2. [Endpoints Disponibles](#2-endpoints-disponibles)
3. [Headers Requeridos](#3-headers-requeridos)
4. [Parámetros de Cálculo](#4-parámetros-de-cálculo)
5. [Respuesta de la API](#5-respuesta-de-la-api)
6. [Limitaciones Descubiertas](#6-limitaciones-descubiertas)
7. [Estrategia de Múltiples Llamadas](#7-estrategia-de-múltiples-llamadas)
8. [Integración con Django (Yalu)](#8-integración-con-django-yalu)
9. [Flujo de Cálculo de Envío](#9-flujo-de-cálculo-de-envío)
10. [Seguridad](#10-seguridad)
11. [Modelos de Datos](#11-modelos-de-datos)
12. [API de Yalu](#12-api-de-yalu)
13. [Ejemplos de Uso](#13-ejemplos-de-uso)
14. [Notas Importantes](#14-notas-importantes)
15. [Resumen Técnico](#15-resumen-técnico)

---

## 1. Descubrimiento de la API

La calculadora de tarifas de Serpost (`https://www.serpost.com.pe/Cliente/CalculadoraTarifa`) usa un iframe que carga la API móvil:

`https://webservice.serpost.com.pe/Ws_Api_Movil_Des/`

Esta API es **pública** (no requiere autenticación ni API Key) y expone endpoints REST para:
- Obtener catálogos de oficinas y destinos
- Calcular tarifas nacionales e internacionales

**Base URL:** `https://webservice.serpost.com.pe/Ws_Api_Movil_Des`

---

## 2. Endpoints Disponibles

### 2.1 Catálogos (GET)

| Endpoint | Método | Descripción | Items |
|----------|--------|-------------|-------|
| `/CalculadoraTarifa/GetOficinas` | GET | Oficinas de origen (todo el Perú) | 1,833 |
| `/CalculadoraTarifa/GetDestinosNacional` | GET | Destinos nacionales | 1,841 |
| `/CalculadoraTarifa/GetDestinosInternacional` | GET | Países destino | 222 |

**Ejemplo de respuesta:**
```json
[
  {"codigo": "2056", "descripcion": "LA LIBERTAD / TRUJILLO / TRUJILLO"},
  {"codigo": "040101", "descripcion": "AREQUIPA / AREQUIPA / AREQUIPA"}
]
```

### 2.2 Cálculo de Tarifas (POST)

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/CalculadoraTarifa/CalcularTarifaNacional` | POST | Envíos dentro del Perú |
| `/CalculadoraTarifa/CalcularTarifaInternacional` | POST | Envíos al extranjero |

---

## 3. Headers Requeridos

**Crítico:** La API rechaza peticiones sin estos headers.

```http
Content-Type: application/x-www-form-urlencoded
Origin: https://www.serpost.com.pe
Referer: https://www.serpost.com.pe/Cliente/CalculadoraTarifa
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36
```

**Nota:** El `Content-Type` debe ser `application/x-www-form-urlencoded`, NO `application/json`. Los parámetros se envían como form data, no como JSON body.

---

## 4. Parámetros de Cálculo

### 4.1 Nacional

| Parámetro | Tipo | Descripción | Ejemplo |
|-----------|------|-------------|---------|
| `content_type` | string | Tipo de contenido | `"carta"`, `"paquete"`, `"documento"`, `"mercancia"` |
| `shipping_weight` | string | Peso en **gramos** | `"200"`, `"1000"`, `"5000"` |
| `origin_office` | string | Código oficina origen | `"2056"` (Trujillo) |
| `national_destination` | string | Código destino nacional | `"040101"` (Arequipa) |
| `package_width` | string | Ancho en cm | `"0"` para cartas, `"20"` para paquetes |
| `package_length` | string | Largo en cm | `"0"` para cartas, `"30"` para paquetes |
| `package_height` | string | Alto en cm | `"0"` para cartas, `"15"` para paquetes |

### 4.2 Internacional

| Parámetro | Tipo | Descripción | Ejemplo |
|-----------|------|-------------|---------|
| `content_type` | string | Tipo de contenido | `"carta"`, `"paquete"` |
| `shipping_weight` | string | Peso en gramos | `"200"` |
| `origin_office` | string | Código oficina origen | `"2056"` |
| `international_destination` | string | Código país Serpost | `"173"` (USA) |
| `package_width` | string | Ancho cm | `"0"` |
| `package_length` | string | Largo cm | `"0"` |
| `package_height` | string | Alto cm | `"0"` |

**⚠️ IMPORTANTE:** Los códigos de destino internacional son **internos de Serpost**, NO códigos ISO. USA es `"173"`, no `"840"`.

---

## 5. Respuesta de la API

```json
[
  {
    "tipoServicio": "SERVICIO ECONOMICO",
    "tipoEnvio": "CARTA COMUN",
    "importe": 8.80,
    "tiempoEntrega": ""
  },
  {
    "tipoServicio": "SERVICIO EXPRESO",
    "tipoEnvio": "ESPECIAL",
    "importe": 10.80,
    "tiempoEntrega": ""
  }
]
```

**Campos:**
- `tipoServicio`: `"SERVICIO ECONOMICO"` | `"SERVICIO EXPRESO"` | `"SERVICIO ECONOMICO INTERNACIONAL"` | `"SERVICIO EXPRESO INTERNACIONAL"`
- `tipoEnvio`: `"CARTA COMUN"` | `"CARTA CERTIFICADA"` | `"ESPECIAL"` | `"DOCUMENTO"` | `"MERCADERIA"` | `"CARTAS"`
- `importe`: Precio en soles (float)
- `tiempoEntrega`: String vacío generalmente, a veces días estimados
- `tipoCertificado`: Solo internacional (`"CERTIFICADO"`)
- `clase`: Solo internacional (`"1RA CLASE"` | `"2DA CLASE"`)
- `rangoPeso`: Solo internacional (`"De 101 a 250 Grs."`)

---

## 6. Limitaciones Descubiertas

### 6.1 Diferencia entre API Móvil y Web Oficial

La **web oficial** (`www.serpost.com.pe/Cliente/CalculadoraTarifa`) muestra más opciones que la **API móvil** (`Ws_Api_Movil_Des`).

| Escenario | Web Oficial | API Móvil |
|-----------|-------------|-----------|
| Paquete 1kg Trujillo→Arequipa | 4 opciones (Económico sin/con certificado, Expreso) | 1 opción (solo Expreso) con `content_type="paquete"` |
| Carta 200g Lima→Arequipa | 3 opciones | 3 opciones ✅ |

### 6.2 Problema con `content_type="paquete"`

Para pesos >500g, la API solo devuelve **Servicio Expreso** cuando se usa `content_type="paquete"`. Las tarifas **Económico** solo aparecen usando `content_type="carta"`, lo cual es técnicamente incorrecto para paquetes pero funciona.

### 6.3 Códigos de Destino

- **Nacional**: Deben ser **string con ceros a la izquierda**. `"040101"` funciona, `40101` (como int) no.
- **Internacional**: Usar códigos **Serpost internos**, no ISO. `"173"` = USA, no `"840"`.

---

## 7. Estrategia de Múltiples Llamadas

Para obtener el **máximo de opciones posibles**, se hacen múltiples llamadas con diferentes `content_type` y se combinan eliminando duplicados:

```python
tipos_a_probar = ["carta", "paquete", "documento", "mercancia"]

for tipo in tipos_a_probar:
    payload["content_type"] = tipo
    # llamar a CalcularTarifaNacional
    # eliminar duplicados por (tipoServicio + tipoEnvio + importe)
```

**Resultado:** Se obtienen tarifas Económicas que de otra forma no aparecerían.

---

## 8. Integración con Django (Yalu)

### 8.1 Arquitectura

```
┌─────────────┐     POST /api/envio/calcular/      ┌─────────────┐     POST Serpost API
│   Frontend  │ ─────────────────────────────────→ │   Django    │ ─────────────────────→
│  (React/Vue)│  {origen, destino}                 │   Backend   │   (desde servidor)
│             │ ←───────────────────────────────── │   (Seguro)  │ ←────────────────────
└─────────────┘     {tarifas, mejor_tarifa, peso}  └─────────────┘
```

**El frontend nunca calcula precios.** Solo envía origen y destino. El backend:
1. Busca el carrito del usuario autenticado
2. Suma los pesos de todos los productos × cantidad
3. Llama a Serpost con el peso total
4. Devuelve tarifas ordenadas por precio

### 8.2 Archivos Creados

| Archivo | Descripción |
|---------|-------------|
| `envios/services/serpost_service.py` | Servicio singleton que encapsula toda la lógica de Serpost |
| `envios/views.py` | Views DRF: `CalcularEnvioDesdeCarritoView`, catálogos |
| `envios/urls.py` | Rutas de la app envíos |
| `envios/apps.py` | Configuración de la app |

### 8.3 Servicio `SerpostService`

**Singleton** (`serpost = SerpostService()`) con métodos:

| Método | Descripción |
|--------|-------------|
| `get_oficinas()` | Catálogo de oficinas (cacheado con `@lru_cache`) |
| `get_destinos_nacional()` | Catálogo nacional (cacheado) |
| `get_destinos_internacional()` | Catálogo internacional (cacheado) |
| `buscar_oficina(query)` | Busca oficina por nombre de ciudad |
| `buscar_destino_nacional(query)` | Busca destino nacional por nombre |
| `buscar_destino_internacional(query)` | Busca destino internacional por nombre |
| `calcular_nacional(peso, origen, destino, tipo, ...)` | Una sola llamada con un content_type |
| `calcular_todas_nacional(peso, origen, destino, ...)` | **Múltiples llamadas**, combina resultados, elimina duplicados, ordena por precio |

---

## 9. Flujo de Cálculo de Envío

### Paso 1: Frontend solicita cálculo

```http
POST /api/envio/calcular/
Authorization: Bearer <token>

{
  "origen": "trujillo",
  "destino": "arequipa"
}
```

### Paso 2: Backend busca ubicaciones

```python
oficina = serpost.buscar_oficina("trujillo")
# → {"codigo": "2056", "descripcion": "LA LIBERTAD / TRUJILLO / TRUJILLO"}

destino = serpost.buscar_destino_nacional("arequipa")
# → {"codigo": "040101", "descripcion": "AREQUIPA / AREQUIPA / AREQUIPA"}
```

### Paso 3: Backend calcula peso desde carrito

```python
carrito = Carrito.objects.get(usuario=request.user)
peso_gramos = carrito.peso_total_gramos()
# → Suma peso_gramos de cada Producto × cantidad en CarritoItem
```

### Paso 4: Backend llama a Serpost

```python
tarifas = serpost.calcular_todas_nacional(
    peso_gramos=1250,
    codigo_origen="2056",
    codigo_destino="040101",
)
```

### Paso 5: Backend devuelve respuesta

```json
{
  "success": true,
  "peso_total_gramos": 1250,
  "peso_total_kg": 1.25,
  "origen": {"codigo": "2056", "descripcion": "LA LIBERTAD / TRUJILLO / TRUJILLO"},
  "destino": {"codigo": "040101", "descripcion": "AREQUIPA / AREQUIPA / AREQUIPA"},
  "tarifas": [
    {"tipo_servicio": "SERVICIO ECONOMICO", "tipo_envio": "CARTA COMUN", "importe": 13.40},
    {"tipo_servicio": "SERVICIO ECONOMICO", "tipo_envio": "CARTA CERTIFICADA", "importe": 13.80},
    {"tipo_servicio": "SERVICIO EXPRESO", "tipo_envio": "ESPECIAL", "importe": 15.20}
  ],
  "mejor_tarifa": {"tipo_servicio": "SERVICIO ECONOMICO", "tipo_envio": "CARTA COMUN", "importe": 13.40},
  "total_opciones": 3
}
```

---

## 10. Seguridad

| Escenario | Protección |
|-----------|------------|
| Usuario modifica precio en consola del navegador | **No afecta** — el backend recalcula desde cero |
| Usuario envía peso falso en el request | **Ignorado** — el backend usa el carrito real de la base de datos |
| Usuario omite origen/destino | **Rechazado** — validación 400 |
| Usuario envía código de destino inexistente | **Rechazado** — se valida contra catálogo Serpost |
| Usuario intenta calcular sin carrito | **Rechazado** — error 400 "carrito vacío" |
| Usuario no autenticado | **Rechazado** — `permission_classes = [IsAuthenticated]` |

**Principio:** El frontend es "tonto". Solo muestra lo que el backend le dice. Todo el cálculo y validación ocurre en el servidor.

---

## 11. Modelos de Datos

### 11.1 Producto (modificado)

```python
class Producto(models.Model):
    # ... campos existentes ...
    
    peso_gramos = models.PositiveIntegerField(
        default=0,
        help_text="Peso del producto en gramos. Ej: 500 = 500g = 0.5kg"
    )
```

**Obligatorio:** Cada producto debe tener `peso_gramos > 0` para que se incluya en el cálculo de envío.

### 11.2 Carrito (método agregado)

```python
class Carrito(models.Model):
    # ... campos existentes ...
    
    def peso_total_gramos(self):
        """Suma el peso de todos los items del carrito."""
        total = 0
        for item in self.items.select_related('producto').all():
            peso_producto = item.producto.peso_gramos or 0
            total += peso_producto * item.cantidad
        return total
```

**Nota:** Usa `select_related('producto')` para evitar N+1 queries.

---

## 12. API de Yalu

### 12.1 Endpoints

| Método | URL | Auth | Descripción |
|--------|-----|------|-------------|
| POST | `/api/envio/calcular/` | Sí | Calcular tarifas desde carrito del usuario |
| GET | `/api/envio/oficinas/?q=lima` | Sí | Buscar oficinas por nombre |
| GET | `/api/envio/destinos/?q=arequipa&tipo=nacional` | Sí | Buscar destinos |

### 12.2 Request/Response de `/api/envio/calcular/`

**Request:**
```json
{
  "origen": "trujillo",
  "destino": "arequipa",
  "internacional": false
}
```

**Response exitoso (200):**
```json
{
  "success": true,
  "peso_total_gramos": 1250,
  "peso_total_kg": 1.25,
  "origen": {"codigo": "2056", "descripcion": "..."},
  "destino": {"codigo": "040101", "descripcion": "..."},
  "tarifas": [...],
  "mejor_tarifa": {...},
  "total_opciones": 3
}
```

**Response error (400):**
```json
{
  "success": false,
  "error": "Tu carrito está vacío o los productos no tienen peso registrado"
}
```

---

## 13. Ejemplos de Uso

### 13.1 Cuaderno + Lápices (Lima → Arequipa)

**Carrito:**
- 2x Cuaderno A4 (400g cada uno) = 800g
- 5x Lápiz grafito (15g cada uno) = 75g

**Peso total:** 875g

**Request:**
```json
{"origen": "lima", "destino": "arequipa"}
```

**Response:**
```json
{
  "peso_total_gramos": 875,
  "tarifas": [
    {"tipo_servicio": "SERVICIO ECONOMICO", "tipo_envio": "CARTA COMUN", "importe": 10.80},
    {"tipo_servicio": "SERVICIO ECONOMICO", "tipo_envio": "CARTA CERTIFICADA", "importe": 11.20},
    {"tipo_servicio": "SERVICIO EXPRESO", "tipo_envio": "ESPECIAL", "importe": 12.80}
  ]
}
```

### 13.2 Laptop + Accesorios (Trujillo → Cusco)

**Carrito:**
- 1x Laptop (2500g)
- 1x Mouse (120g)
- 1x Funda (300g)

**Peso total:** 2920g ≈ 3kg

**Request:**
```json
{"origen": "trujillo", "destino": "cusco"}
```

**Response:**
```json
{
  "peso_total_gramos": 2920,
  "peso_total_kg": 2.92,
  "tarifas": [
    {"tipo_servicio": "SERVICIO ECONOMICO", "tipo_envio": "ENCOMIENDA CERTIFICADA", "importe": 18.50},
    {"tipo_servicio": "SERVICIO ECONOMICO", "tipo_envio": "ENCOMIENDA COMUN", "importe": 17.20},
    {"tipo_servicio": "SERVICIO EXPRESO", "tipo_envio": "ESPECIAL", "importe": 22.40}
  ]
}
```

### 13.3 Envío Internacional (Lima → USA)

**Request:**
```json
{"origen": "lima", "destino": "estados unidos", "internacional": true}
```

**Response:**
```json
{
  "peso_total_gramos": 500,
  "tarifas": [
    {"tipo_servicio": "SERVICIO ECONOMICO INTERNACIONAL", "tipo_envio": "CARTAS", "importe": 49.60, "clase": "2DA CLASE"},
    {"tipo_servicio": "SERVICIO ECONOMICO INTERNACIONAL", "tipo_envio": "CARTAS", "importe": 50.40, "clase": "1RA CLASE"},
    {"tipo_servicio": "SERVICIO EXPRESO INTERNACIONAL", "tipo_envio": "DOCUMENTO", "importe": 140.00}
  ]
}
```

---

## 14. Notas Importantes

### 14.1 Pesos de Productos

- **Obligatorio:** Todo producto debe tener `peso_gramos > 0`
- **Formato:** Entero en gramos (no kilos, no decimales)
- **Ejemplos:** Cuaderno = 400, Lápiz = 15, Laptop = 2500

### 14.2 Códigos de Ubicación

| Tipo | Formato | Ejemplo |
|------|---------|---------|
| Oficina origen | String | `"2056"` |
| Destino nacional | String con ceros | `"040101"` (Arequipa) |
| Destino internacional | Código Serpost | `"173"` (USA), `"009"` (España) |

### 14.3 Tiempos de Entrega

La API generalmente devuelve `tiempoEntrega: ""` (vacío). Los tiempos estimados son:
- **Económico:** 7-10 días
- **Expreso:** 2-3 días

### 14.4 Cache

Los catálogos (`get_oficinas`, `get_destinos_*`) usan `@lru_cache(maxsize=1)` para no pedirlos en cada request. Se cachean en memoria del proceso Django.

### 14.5 Timeout

Todas las llamadas a Serpost tienen timeout de 10 segundos. Si falla, se devuelve error 500 al frontend.

### 14.6 Docker

En entorno Docker, las migraciones se ejecutan con:

```bash
docker exec -it yalu-backend python manage.py makemigrations
docker exec -it yalu-backend python manage.py migrate
```

---

## 15. Resumen Técnico

| Aspecto | Detalle |
|---------|---------|
| **API externa** | Serpost `Ws_Api_Movil_Des` |
| **Autenticación** | No requiere (pública) |
| **Formato de datos** | `x-www-form-urlencoded` |
| **Cálculo de peso** | Backend (suma desde carrito) |
| **Cálculo de tarifa** | Backend (llama a Serpost) |
| **Seguridad** | Frontend no puede manipular precios |
| **Cache** | `@lru_cache` en catálogos |
| **Peso por producto** | `Producto.peso_gramos` |
| **Peso del carrito** | `Carrito.peso_total_gramos()` |

---

*Documento generado para el proyecto **Yalu** — Integración de envíos con Serpost.*