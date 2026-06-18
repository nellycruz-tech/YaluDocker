import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '';

const msApi = axios.create({
  headers: { 'Content-Type': 'application/json' },
});

// ── INVENTORY ──────────────────────────────────────────────
export const inventoryGetAll = () =>
  msApi.get(`${BASE}/ms-inventory/api/inventory`).then(r => r.data);

export const inventoryGetLowStock = () =>
  msApi.get(`${BASE}/ms-inventory/api/inventory/low-stock`).then(r => r.data);

export const inventoryCreate = (item) =>
  msApi.post(`${BASE}/ms-inventory/api/inventory`, item).then(r => r.data);

export const inventoryUpdate = (id, item) =>
  msApi.put(`${BASE}/ms-inventory/api/inventory/${id}`, item).then(r => r.data);

export const inventoryDelete = (id) =>
  msApi.delete(`${BASE}/ms-inventory/api/inventory/${id}`);

export const inventoryUpdateStock = (payload) =>
  msApi.put(`${BASE}/ms-inventory/api/inventory/stock`, payload).then(r => r.data);

// ── BILLING ────────────────────────────────────────────────
export const billingGetAll = () =>
  msApi.get(`${BASE}/ms-billing/api/billing/comprobantes`).then(r => r.data);

export const billingGetByPedido = (numeroPedido) =>
  msApi.get(`${BASE}/ms-billing/api/billing/comprobante/${numeroPedido}`).then(r => r.data);

export const billingEmitir = (payload) =>
  msApi.post(`${BASE}/ms-billing/api/billing/emitir`, payload).then(r => r.data);

// ── TRACKING ───────────────────────────────────────────────
export const trackingGetStatus = (orderId) =>
  msApi.get(`${BASE}/ms-tracking/api/orders/status/${orderId}`).then(r => r.data);

export const trackingGetHistory = (orderId) =>
  msApi.get(`${BASE}/ms-tracking/api/orders/history/${orderId}`).then(r => r.data);

export const trackingUpdateStatus = (payload) =>
  msApi.post(`${BASE}/ms-tracking/api/orders/status`, payload).then(r => r.data);
