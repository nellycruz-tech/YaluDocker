# CHANGELOG COMPLETO — PROYECTO YALÚ
## Librería Bazar Yalú — E-Commerce Full Stack
**Período:** Enero 2026 — Junio 2026
**Equipo:** Junior (Papucho), Gian, Nelly, Leisy, Esteban, Maricela, Santillán

---

## INFRAESTRUCTURA & DESPLIEGUE

### Google Cloud Platform (GCP)
- Creación de VM `yalu-tienda` en zona `southamerica-east1-a`, Debian 12, e2-medium
- Configuración de IP estática (`34.95.152.128`)
- Instalación de Docker + Docker Compose en la VM
- Configuración de firewall GCP (puertos 80, 443, 8000, 8082, 8083, 8084)
- Setup SSH con usuario `junioralexanderperezzamudio`

### Dominio & SSL
- Registro de dominio `tienda-yalu.duckdns.org` con DuckDNS
- Certificado SSL con Let's Encrypt via Certbot (renovado 09/06/2026)
- Configuración HTTPS completo en nginx
- Redirección HTTP → HTTPS automática

### Docker Compose (8 contenedores) — actualizado 09/06/2026
- yalu-db: postgres:15-alpine :5432
- yalu-redis: redis:7-alpine :6379
- yalu-backend: django+huey :8000
- yalu-frontend: react+nginx :80
- yalu-ms-order-tracking: spring boot :8082
- yalu-ms-billing: spring boot :8083
- yalu-ms-inventory: spring boot :8084 (NUEVO)
- yalu-nginx: nginx:alpine :80 :443

### Nginx — actualizado 09/06/2026
- Rutas nuevas para microservicios:
  - /ms-billing/ → yalu-ms-billing:8083
  - /ms-inventory/ → yalu-ms-inventory:8084
  - /ms-tracking/ → yalu-ms-order-tracking:8082

---

## BACKEND — Django REST Framework

### Arquitectura Base
- Django 4.x + Django REST Framework
- PostgreSQL 15 como base de datos principal
- Redis para caché (django-redis)
- Huey para tareas asíncronas (optimización de imágenes)
- Firebase Admin SDK para autenticación
- Django Unfold para panel de administración personalizado

### Apps Django Implementadas

#### catalogo
- Modelos: Categoria, Marca, Producto, ProductoVariante, ImagenProducto, TerminoBusqueda
- Filtros: por categoría, marca, precio_min, precio_max
- Búsqueda con TrigramSimilarity (PostgreSQL)
- Caché en categorías y marcas via Redis
- 50 productos cargados con imágenes reales

#### usuarios
- Modelo Usuario con Firebase UID
- Autenticación Firebase personalizada (FirebaseAuthentication)
- Endpoint validación DNI via Decolecta/RENIEC (/api/usuarios/dni/)

#### ventas
- Modelos: Pedido, PedidoDetalle, Pago, Comprobante
- CrearPedidoView, CrearPedidoInvitadoView
- ProcesarPagoCulqiView, ProcesarPagoYapeView
- DescargarBoletaView — genera PDF directo desde datos del pedido
- Integración automática con ms-billing al crear pedido

#### carrito
- Modelos: Carrito, CarritoItem, LogCarrito
- Sincronización carrito autenticado con backend

#### comentarios
- Modelo Comentario con ContentType genérico
- ComentarioViewSet: acepta content_type como string o ID numérico
- Fix perform_create: instancia Usuario correcta

#### politicas
- Modelo Politica con tipos: cookies, terminos, privacidad, footer

### Panel Admin Django — NUEVO 09/06/2026
- Vista personalizada `/admin/microservicios/` integrada al sidebar de Unfold
- Sección "Microservicios → Panel Spring Boot" en navegación lateral
- Panel con dark mode usando variables CSS de Unfold
- Proxy Django `/api/ms/<service>/<path>` para comunicación interna con microservicios
  - `yalu/admin_microservicios.py` — vista protegida con staff_member_required
  - `yalu/ms_proxy.py` — proxy interno hacia los 3 microservicios Spring Boot

### Correcciones 09/06/2026
- Fix imágenes Mixed Content: URLs migradas de http://localhost:8000 a https://tienda-yalu.duckdns.org en BD
- Fix encoding settings.py: títulos con caracteres UTF-8 corregidos

---

## FRONTEND — React 19 + Vite + Tailwind

### Stack
- React 19 + Vite (pnpm)
- Tailwind CSS v4
- Firebase Auth (Google OAuth)
- Axios para peticiones HTTP

### Páginas
- / y /index → HomePage
- /productos → Catálogo con filtros
- /productos/:id → ProductoDetalle
- /carrito → CarritoPage
- /checkout → CheckoutPage 3 pasos
- /mis-pedidos → MisPedidosPage
- /encargos y /encargos/:id → Encargos
- /configuracion, /login, /registro

### Correcciones & Mejoras 09/06/2026
- Logo real de Librería Bazar Yalú restaurado en Header (import desde assets/logo.jpg)
- CookieBanner: eliminado useEffect con setState — lógica movida al inicializador de useState
- CheckoutPage: banner "¿Usar tus datos guardados?" al cargar perfil del usuario
- CheckoutPage: integración RENIEC — al escribir DNI de 8 dígitos consulta api.apis.net.pe y muestra banner con nombre encontrado para autocompletar

### Nuevos servicios 09/06/2026
- `src/services/microservicesApi.js` — centraliza llamadas a los 3 microservicios Spring Boot vía proxy Django

---

## MICROSERVICIOS — actualizado 09/06/2026

### ms-order-tracking (Spring Boot — Puerto 8082)
- Tracking de estado de pedidos en tiempo real
- Estados: PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED
- Endpoints: POST /status, GET /status/{orderId}, GET /history/{orderId}, GET /user/{userId}
- Tabla: order_tracking (creada manualmente en PostgreSQL)
- Health check: GET /health

### ms-billing (Spring Boot — Puerto 8083)
- Generación de boletas y facturas electrónicas PDF con iText
- Numeración correlativa automática (B001-00000001, F001-00000001)
- Endpoints: POST /emitir, GET /comprobante/{codigo}, GET /comprobantes, GET /health
- Variables de entorno: BILLING_EMPRESA_RUC, BILLING_EMPRESA_RAZON_SOCIAL, BILLING_EMPRESA_DIRECCION

### ms-inventory (Spring Boot — Puerto 8084) — NUEVO 09/06/2026
- CRUD completo de inventario de productos
- Alertas de stock bajo (stock <= minStock)
- Endpoints:
  - GET /api/inventory — lista todos
  - GET /api/inventory/{id} — por ID
  - GET /api/inventory/product/{productId} — por producto
  - GET /api/inventory/low-stock — productos con stock bajo
  - POST /api/inventory — crear ítem
  - PUT /api/inventory/{id} — actualizar ítem
  - PUT /api/inventory/stock — ajustar stock (ADD/SUBTRACT)
  - DELETE /api/inventory/{id} — eliminar ítem
  - GET /api/inventory/health
- Tabla: inventory_items (creada manualmente en PostgreSQL)
- Dockerfile y build en Docker Compose

---

## PANEL ADMIN SPRING BOOT — NUEVO 09/06/2026

Panel integrado en Django Admin (`/admin/microservicios/`) con:

**ms-inventory:**
- Tab Lista: tabla con todos los ítems, estado OK/Bajo, botón Eliminar
- Tab Stock bajo: ítems con stock ≤ mínimo
- Tab Nuevo: formulario POST para crear ítem

**ms-billing:**
- Tab Comprobantes: tabla con todos los comprobantes emitidos
- Tab Buscar: búsqueda por número de pedido
- Tab Emitir: formulario POST para emitir boleta/factura

**ms-order-tracking:**
- Tab Buscar pedido: historial completo por Order ID
- Tab Actualizar estado: formulario POST para cambiar estado de pedido

---

## AUTENTICACIÓN

### Firebase Authentication
- Proyecto: proyecto-yalu
- Google OAuth configurado
- Token refresh automático en interceptor Axios

---

## PAGOS

### Culqi (Sandbox)
- Integración v4 con popup
- Tarjeta Visa/Mastercard + Yape
- Comisión pasarela: 3.99% + IGV

---

## ANDROID (Kotlin)

### Stack
- Kotlin + Android Studio
- Retrofit2 + OkHttp, Glide, Firebase Auth
- Room Database, Navigation Component

### Pantallas
- Login con Google Firebase
- Home con catálogo, Detalle de producto
- Carrito, Checkout, Perfil, Mis Pedidos

---

## BASE DE DATOS

### PostgreSQL 15
- Base: yalu_db / Usuario: yalu_user
- 50 productos con imágenes reales
- 8 categorías, múltiples marcas

### Tablas nuevas 09/06/2026
- inventory_items — creada manualmente para ms-inventory
- order_tracking — creada manualmente para ms-order-tracking

---

## REPOSITORIO GIT
- Repo: https://github.com/GianMarcoDelaCruzBernardo/yalu-pro
- Rama principal: main (actualizada 09/06/2026)

---

## URLs DE PRODUCCIÓN

- https://tienda-yalu.duckdns.org — Tienda web principal
- https://tienda-yalu.duckdns.org/admin/ — Panel administración Django
- https://tienda-yalu.duckdns.org/admin/microservicios/ — Panel Spring Boot
- https://tienda-yalu.duckdns.org/api/ — API REST Django
- https://tienda-yalu.duckdns.org/ms-billing/ — ms-billing via nginx
- https://tienda-yalu.duckdns.org/ms-inventory/ — ms-inventory via nginx
- https://tienda-yalu.duckdns.org/ms-tracking/ — ms-tracking via nginx
- http://34.95.152.128:8000/admin/microservicios/ — Panel Spring Boot (IP directa)

---

## PENDIENTES

### Alta Prioridad
- [ ] Android — actualizar BASE_URL a https://tienda-yalu.duckdns.org/api/
- [ ] Android — fix error 400 en pagos CASH/BANK/CARD
- [ ] Generar APK release firmado

### Media Prioridad
- [ ] Pruebas de pago completo con Culqi sandbox
- [ ] Google Sign-In Android
- [ ] Yape QR generation Android
- [ ] Dark mode Android

### Infraestructura
- [ ] Script auto-renovación certificado Let's Encrypt
- [ ] CDN Cloudflare (requiere dominio propio)
- [ ] Índices en BD para performance

---

## FLUJO DE TRABAJO

Desarrollo local (VS Code)
→ git push origin feature/...
→ SSH a VM GCP
→ git pull
→ docker compose up -d --build
→ https://tienda-yalu.duckdns.org

---

*Actualizado el 9 de junio de 2026 — Equipo Yalú, Tecsup Trujillo*
