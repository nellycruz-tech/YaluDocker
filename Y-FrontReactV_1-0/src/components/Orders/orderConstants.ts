// src/components/Orders/orderConstants.ts

import type { OrderStatus } from '../../types/orders';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING:    'Pendiente',
  PAID:       'Pagado',
  PREPARING:  'En preparación',
  READY:      'Listo para envío',
  DISPATCHED: 'Despachado',
  ON_THE_WAY: 'En camino',
  NEARBY:     'Cerca de ti',
  DELIVERED:  'Entregado',
  CANCELLED:  'Cancelado',
};

export const STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING:    'bg-theme-hover text-text-secondary',
  PAID:       'bg-blue-100 text-blue-700',
  PREPARING:  'bg-yellow-100 text-yellow-700',
  READY:      'bg-indigo-100 text-indigo-700',
  DISPATCHED: 'bg-purple-100 text-purple-700',
  ON_THE_WAY: 'bg-orange-100 text-orange-700',
  NEARBY:     'bg-amber-100 text-amber-700',
  DELIVERED:  'bg-green-100 text-green-700',
  CANCELLED:  'bg-red-100 text-red-700',
};

export const STATUS_DOT: Record<OrderStatus, string> = {
  PENDING:    'bg-gray-400',
  PAID:       'bg-blue-500',
  PREPARING:  'bg-yellow-500',
  READY:      'bg-indigo-500',
  DISPATCHED: 'bg-purple-500',
  ON_THE_WAY: 'bg-orange-500',
  NEARBY:     'bg-amber-500',
  DELIVERED:  'bg-green-500',
  CANCELLED:  'bg-accent-light0',
};

// Orden lógico para el timeline
export const STATUS_ORDER: OrderStatus[] = [
  'PENDING', 'PAID', 'PREPARING', 'READY',
  'DISPATCHED', 'ON_THE_WAY', 'NEARBY', 'DELIVERED',
];
