# Changelog

Todos los cambios notables de este proyecto están documentados aquí.

Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.0.0/).

---

## [Unreleased]

### En progreso
- Modo producción Culqi (pendiente validación de negocio)
- Webhooks de confirmación de pago asíncrono

---

## [2.3.0] — 2026-05-29

### ✨ Added
- **`CheckoutPage.jsx`** — Página de checkout con stepper de 3 pasos (Carrito → Datos → Pago)
  - Auto-rellena formulario con perfil y dirección principal del usuario autenticado
  - Campos: Nombres, Apellidos, DNI, Teléfono, Correo, Departamento, Provincia, Distrito, Dirección detallada, Referencia
  - Selector de método de entrega: `recojo` | `delivery` | `courier` (+S/. 10.00)
  - Selector de comprobante: `boleta` | `factura`
  - Campo de observación libre para el repartidor
- **Comisión Culqi trasladada al cliente**
  - Cálculo: `3.99% × 1.18 IGV = ~4.71%` sobre `subtotal + costo_envio`
  - Desglosada en el resumen antes de confirmar el pago
  - El monto enviado a Culqi incluye la comisión

### 🔧 Changed
- **`useCulqi.js`** — Cierre automático del modal tras recibir token (`window.Culqi?.close()`)
- **`CheckoutPage.jsx`** — Pre-rellena email del cliente en modal Culqi (`culqi.client = { email }`)
- **`CheckoutPage.jsx`** — Estilo del modal adaptado a colores Yalú (`maincolor: '#dc2626'`)
- **`LamborghiniShop.jsx`** — Botón "Proceder al pago" navega a `/checkout` en vez de `/carrito`

---

## [2.2.0] — 2026-05-28

### ✨ Added
- **Integración Culqi Custom Checkout v4**
  - `useCulqi.js` — hook que carga `https://js.culqi.com/checkout-js` y registra `window.culqi`
  - Métodos habilitados: tarjeta, Yape
  - Modal estilizado con colores de marca
- **`CheckoutPage.jsx`** — Paso 2 confirma pedido y abre modal Culqi

### 🔧 Changed
- **`PaymentForm.jsx`** — Simplificado; delega lógica de pago a `CheckoutPage`
- **`ventas/views.py`** — `ProcesarPagoCulqiView`: monto siempre viene de BD, nunca del frontend

### 🐛 Fixed
- Amount en Culqi usaba solo `subtotal`; corregido a `subtotal + costoEnvio`

---

## [2.1.0] — 2026-05-28

### ✨ Added
- **`carrito/` — Nueva app Django independiente**
  - `carrito/models.py`: `Carrito` (OneToOne → Usuario), `CarritoItem` (FK → Producto + variante, `unique_together`)
  - `carrito/serializers.py`: `CarritoItemSerializer` con campos aplanados y URL absoluta de imagen; `CarritoSerializer` anidado
  - `carrito/views.py`: `CarritoView` con `authentication_classes = [FirebaseAuthentication]` explícito
    - `GET /api/carrito/` — obtiene o crea carrito del usuario autenticado
    - `POST /api/carrito/actualizar/` — reemplaza items con validaciones de seguridad
  - `carrito/urls.py`, `carrito/apps.py`, `carrito/admin.py`
- **Validaciones de seguridad en `CarritoView.post`**
  - Máximo 50 items por request
  - Cantidad: `1 ≤ cantidad ≤ 100`
  - Producto debe existir y estar activo
  - Precio siempre desde BD, nunca del cliente

### 🔧 Changed
- **`config/settings.py`** — `'carrito'` agregado a `INSTALLED_APPS`; sidebar Unfold apunta a `admin:carrito_carrito_changelist`
- **`config/urls.py`** — `path('api/carrito/', include('carrito.urls'))`
- **`nginx/nginx.conf`** — `proxy_set_header Authorization $http_authorization` en bloque `/api/`
- **`src/services/api.js`** — `getCarrito` y `syncCarrito` usan `axios` directo con token explícito en header; rutas migradas a `/api/carrito/`
- **`src/context/CartProvider.jsx`** — `iniciarSesionCarrito` recibe `firebaseUser` y obtiene token directo; `guardarEnBackend` obtiene token de `auth.currentUser`

### 🗑️ Removed
- **`ventas/models.py`** — Eliminados `Carrito`, `CarritoItem`
- **`ventas/serializers.py`** — Eliminados `CarritoSerializer`, `CarritoItemSerializer`
- **`ventas/views.py`** — Eliminada `CarritoView`
- **`ventas/urls.py`** — Eliminadas rutas `/carrito/` y `/carrito/actualizar/`
- **`ventas/admin.py`** — Eliminados `CarritoAdmin`, `CarritoItemInline`

### 🐛 Fixed
- **401 en `/api/ventas/carrito/`** — `FirebaseAuthentication.authenticate()` nunca se ejecutaba porque DRF rechazaba antes de llegar al view; resuelto moviendo el carrito a su propia app con auth explícita
- **Token no llegaba al backend** — `getCarrito`/`syncCarrito` bypasseaban el interceptor de axios y no enviaban el header `Authorization`
- **Nginx bloqueaba el header** — faltaba `proxy_set_header Authorization` en el bloque `/api/`

---

## [2.0.0] — 2026-05-27

### ✨ Added
- **`src/pages/CheckoutPage.jsx`** — Página base de checkout (stepper inicial)
- **Migración de carrito de Svelte Web Component a React nativo**
  - `CartContext`, `CartProvider`, `useCart` — Context API con sincronización Firebase + backend
  - `LamborghiniShop.jsx` — Drawer lateral del carrito

### 🔧 Changed
- **`CartProvider.jsx`** — Sincronización dual: localStorage (invitado) y backend (autenticado)
- **`usuarios/authentication.py`** — `FirebaseAuthentication` verifica token Bearer y crea usuario local si no existe

### 🗑️ Removed
- Web Component Svelte (`yalu-carrito`) eliminado del stack
- Dependencia de `localStorage` para autenticación eliminada de `api.js`

---

## Flujo completo — De carrito a pago aprobado

```
Usuario agrega producto
  └─► CartProvider.agregarItem()
        └─► POST /api/carrito/actualizar/  [token Firebase]

Usuario abre /checkout
  └─► GET /api/usuarios/perfil/  → auto-rellena formulario

Usuario completa datos → confirma
  └─► POST /api/ventas/pedidos/crear/
        ├─ Valida uid, productos activos, stock
        ├─ Crea Pedido + PedidoDetalle + Pago(pendiente) + Comprobante
        └─ Devuelve codigo: "YAL-YYYYMM-XXXXXX"

Culqi.open() → usuario paga
  └─► window.culqi() recibe token → window.Culqi.close()
        └─► POST /api/ventas/pagos/procesar/
              ├─ Backend llama API Culqi con monto de BD
              ├─ Culqi aprueba
              ├─ Pago.estado = 'aprobado'
              └─ Pedido.estado = 'pagado'

Frontend: setExito(true) + limpiarCarrito()
```

---

## Archivos modificados

| Archivo | Versión | Tipo |
|---|---|---|
| `carrito/models.py` | 2.1.0 | ➕ Nuevo |
| `carrito/serializers.py` | 2.1.0 | ➕ Nuevo |
| `carrito/views.py` | 2.1.0 | ➕ Nuevo |
| `carrito/urls.py` | 2.1.0 | ➕ Nuevo |
| `carrito/apps.py` | 2.1.0 | ➕ Nuevo |
| `carrito/admin.py` | 2.1.0 | ➕ Nuevo |
| `ventas/models.py` | 2.1.0 | 🔧 Modificado |
| `ventas/serializers.py` | 2.1.0 | 🔧 Modificado |
| `ventas/views.py` | 2.1.0 | 🔧 Modificado |
| `ventas/urls.py` | 2.1.0 | 🔧 Modificado |
| `ventas/admin.py` | 2.1.0 | 🔧 Modificado |
| `config/settings.py` | 2.1.0 | 🔧 Modificado |
| `config/urls.py` | 2.1.0 | 🔧 Modificado |
| `nginx/nginx.conf` | 2.1.0 | 🔧 Modificado |
| `src/services/api.js` | 2.1.0 | 🔧 Modificado |
| `src/context/CartProvider.jsx` | 2.1.0 | 🔧 Modificado |
| `src/hooks/useCulqi.js` | 2.2.0 | ➕ Nuevo |
| `src/pages/CheckoutPage.jsx` | 2.3.0 | ➕ Nuevo |
| `src/components/Checkout/PaymentForm.jsx` | 2.2.0 | 🔧 Modificado |

---

[Unreleased]: https://github.com/tu-usuario/yalu/compare/v2.3.0...HEAD
[2.3.0]: https://github.com/tu-usuario/yalu/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/tu-usuario/yalu/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/tu-usuario/yalu/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/tu-usuario/yalu/releases/tag/v2.0.0
