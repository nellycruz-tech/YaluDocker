// src/types/orders.ts

export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'PREPARING'
  | 'READY'
  | 'DISPATCHED'
  | 'ON_THE_WAY'
  | 'NEARBY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface TrackingEvent {
  id: number;
  orderId: number;
  status: OrderStatus;
  description: string;
  updatedAt: string;
}

export interface OrderTracking {
  status: TrackingEvent | null;
  history: TrackingEvent[];
}

export interface OrderItem {
  id: number;
  producto: number;
  producto_nombre: string;
  producto_imagen: string | null;
  variante: number | null;
  variante_nombre: string | null;
  cantidad: number;
  precio_unitario: string;
  subtotal: string;
}

export interface Order {
  id: number;
  codigo: string;
  estado: string;
  subtotal: string;
  descuento: string;
  costo_envio: string;
  total: string;
  metodo_entrega: string;
  observacion: string;
  fecha: string;
  detalles: OrderItem[];
  tracking: OrderTracking | null;
}
