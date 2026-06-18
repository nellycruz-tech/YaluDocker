// src/services/ordersApi.ts
// Consume el backend principal Django (que hace proxy al microservicio)
// NO consume el microservicio directamente.

import api from './api';
import type { Order, OrderTracking } from '../types/orders';

export const getMisPedidos = (): Promise<Order[]> =>
  api.get('/api/mis-pedidos/').then((r) => r.data);

export const getTrackingPedido = (orderId: number): Promise<OrderTracking> =>
  api.get(`/api/mis-pedidos/${orderId}/tracking/`).then((r) => r.data);
