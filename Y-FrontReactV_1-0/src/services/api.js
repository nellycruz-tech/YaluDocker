import axios from 'axios';
import { auth } from '../config/firebase';

const BASE_URL = import.meta.env.VITE_API_URL || '';
const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor para inyectar token automáticamente
api.interceptors.request.use(async (config) => {
  try {
    if (config.headers.Authorization) return config;
    const user = auth.currentUser;
    if (user) {
      const tokenResult = await user.getIdTokenResult(false);
      const expMs = new Date(tokenResult.expirationTime).getTime();
      const nowMs = Date.now();
      const minutosRestantes = (expMs - nowMs) / 1000 / 60;

      const token = minutosRestantes < 5
        ? await user.getIdToken(true)
        : tokenResult.token;

      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error("Error al obtener token:", error);
  }

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.log('🔴 interceptor:', err?.response?.status, err?.response?.data); // 👈
    const status = err?.response?.status;
    const data = err?.response?.data;
    const url = err?.config?.url || '';

    const esCuentaDesactivada =
      (status === 403 || status === 401) && (
        data?.estado === false ||
        JSON.stringify(data).toLowerCase().includes('desactivada')
      ) && !url.includes('/reactivar/')
      && window.location.pathname !== '/reactivar-cuenta'; // 👈 evita el loop

    if (esCuentaDesactivada) {
      window.location.href = '/reactivar-cuenta';
      return new Promise(() => { });
    }

    return Promise.reject(err);
  }
);

// --- Catálogo ---
export const getProductos = (params = {}) => api.get('/api/catalogo/productos/', { params });
export const getProducto = (pk) => api.get(`/api/catalogo/productos/${pk}/`);
export const buscarProductos = (query, limit = 6) =>
  api.get('/api/catalogo/productos/', { params: { search: query, page_size: limit } });
export const getCategorias = () => api.get('/api/catalogo/categorias/');
export const getMarcas = () => api.get('/api/catalogo/marcas/');

// --- Usuarios / Perfil ---
export const loginFirebase = (token) => api.post('/api/usuarios/login/', { firebase_token: token });
export const getPerfil = (uid) => api.get('/api/usuarios/perfil/', { params: { uid } });

// --- Ventas / Pedidos ---
export const crearPedido = (data) => api.post('/api/ventas/pedidos/crear/', data);
export const crearPedidoInvitado = (data) => api.post('/api/ventas/pedidos/crear-invitado/', data);
export const getPedidos = () => api.get('/api/ventas/pedidos/');
export const sincronizarCarrito = (pedidoId) => api.post('/api/ventas/sincronizar-carrito/', { pedido_id: pedidoId });

// --- Carrito (CORREGIDO: usa la instancia api con interceptor) ---
export const getCarrito = (token = null) => api.get('/api/carrito/', {
  headers: token ? { Authorization: `Bearer ${token}` } : {}
});
export const syncCarrito = (items) => api.post('/api/carrito/actualizar/', { items });

export const calcularDesglose = (data) => api.post('/api/ventas/calcular-desglose/', data);

// --- Trabajos ---
export const getTrabajos = () => api.get('/api/trabajos/');
export const getTrabajo = (pk) => api.get(`/api/trabajos/${pk}/`);
export const getTrabajosRelacionados = (pk) => api.get(`/api/trabajos/${pk}/relacionados/`);
export const enviarValoracion = (pk, data) => api.post(`/api/trabajos/${pk}/valorar/`, data);

// --- Envios ---

export const getConfiguracionEnvio = () => 
    api.get('/api/envio/configuracion/');

export const calcularEnvio = (data) => 
    api.post('/api/envio/calcular/', data);

export const buscarDestinos = (query, tipo = 'nacional') => 
    api.get(`/api/envio/destinos/?q=${encodeURIComponent(query)}&tipo=${tipo}`);

export const getDestinoPorUbicacion = (data) => 
    api.post('/api/envio/destino-por-ubicacion/', data);


// --- Pasarela de Pagos (Culqi) ---
export const procesarPagoCulqi = async (token, pedidoCodigo) => {
  const response = await api.post('/api/ventas/pagos/procesar/', {
    token_id: token.id,
    email: token.email,
    pedido_codigo: pedidoCodigo,
  });
  return response.data;
};

export default api;