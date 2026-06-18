// src/components/Orders/OrderCard.tsx
import React, { useState } from 'react';
import type { Order, OrderStatus } from '../../types/orders';
import { StatusBadge } from './StatusBadge';
import { OrderTimeline } from './OrderTimeline';

interface Props {
  order: Order;
}

const ENTREGA_LABEL: Record<string, string> = {
  recojo:   'Recojo en tienda',
  delivery: 'Delivery propio',
  courier:  'Courier',
};

export const OrderCard: React.FC<Props> = ({ order }) => {
  const [expanded, setExpanded] = useState(false);

  const currentStatus = order.tracking?.status?.status ?? null;
  const history       = order.tracking?.history ?? [];

  const fecha = new Date(order.fecha).toLocaleDateString('es-PE', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <article className="bg-theme-card rounded-xl shadow-sm border border-border-light overflow-hidden">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
        <div>
          <p className="text-xs text-text-muted font-mono">{order.codigo}</p>
          <p className="text-sm text-text-secondary mt-0.5">{fecha}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={(currentStatus ?? 'PENDING') as OrderStatus} />
          <span className="text-sm font-semibold text-text-primary">
            S/ {parseFloat(order.total).toFixed(2)}
          </span>
        </div>
      </div>

      {/* Resumen de productos */}
      <div className="px-4 pb-3 border-t border-border-light">
        <div className="flex flex-wrap gap-2 mt-3">
          {order.detalles.slice(0, 3).map((item) => (
            <div key={item.id} className="flex items-center gap-2 bg-theme-page rounded-lg p-2 min-w-0">
              {item.producto_imagen ? (
                <img
                  src={item.producto_imagen}
                  alt={item.producto_nombre}
                  className="w-8 h-8 rounded object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded bg-theme-hover flex-shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium text-text-primary truncate max-w-[140px]">
                  {item.producto_nombre}
                </p>
                <p className="text-xs text-text-muted">x{item.cantidad}</p>
              </div>
            </div>
          ))}
          {order.detalles.length > 3 && (
            <span className="text-xs text-text-muted self-center">
              +{order.detalles.length - 3} más
            </span>
          )}
        </div>
      </div>

      {/* Botón expandir */}
      <div className="border-t border-border-light">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-2.5 text-xs text-text-secondary hover:bg-theme-page transition-colors"
        >
          <span>{expanded ? 'Ocultar seguimiento' : 'Ver seguimiento'}</span>
          <svg
            className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Panel expandido */}
      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t border-border-light space-y-4">
          {/* Timeline */}
          <div>
            <p className="text-xs font-semibold text-text-secondary mb-2 uppercase tracking-wide">
              Estado del envío
            </p>
            <OrderTimeline currentStatus={currentStatus as OrderStatus | null} history={history} />
          </div>

          {/* Detalles del pedido */}
          <div>
            <p className="text-xs font-semibold text-text-secondary mb-2 uppercase tracking-wide">
              Detalle del pedido
            </p>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-text-muted border-b border-border-light">
                  <th className="text-left py-1 font-medium">Producto</th>
                  <th className="text-right py-1 font-medium">Cant.</th>
                  <th className="text-right py-1 font-medium">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.detalles.map((item) => (
                  <tr key={item.id} className="border-b border-border-light">
                    <td className="py-1 text-text-primary">
                      {item.producto_nombre}
                      {item.variante_nombre && (
                        <span className="text-text-muted"> — {item.variante_nombre}</span>
                      )}
                    </td>
                    <td className="py-1 text-right text-text-secondary">{item.cantidad}</td>
                    <td className="py-1 text-right text-text-primary">
                      S/ {parseFloat(item.subtotal).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totales */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-text-secondary">
              <span>Subtotal</span><span>S/ {parseFloat(order.subtotal).toFixed(2)}</span>
            </div>
            {parseFloat(order.descuento) > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Descuento</span><span>-S/ {parseFloat(order.descuento).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-text-secondary">
              <span>Envío ({ENTREGA_LABEL[order.metodo_entrega] ?? order.metodo_entrega})</span>
              <span>S/ {parseFloat(order.costo_envio).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold text-text-primary border-t border-border-light pt-1">
              <span>Total</span><span>S/ {parseFloat(order.total).toFixed(2)}</span>
            </div>
          </div>

          {order.observacion && (
            <p className="text-xs text-text-secondary bg-theme-page rounded p-2">
              <span className="font-medium">Nota: </span>{order.observacion}
            </p>
          )}
        </div>
      )}
    </article>
  );
};
