// src/components/Orders/OrderTimeline.tsx
import React from 'react';
import type { OrderStatus, TrackingEvent } from '../../types/orders';
import { STATUS_LABEL, STATUS_ORDER, STATUS_DOT } from './orderConstants';

interface Props {
  currentStatus: OrderStatus | null;
  history: TrackingEvent[];
}

export const OrderTimeline: React.FC<Props> = ({ currentStatus, history }) => {
  const currentIndex = currentStatus ? STATUS_ORDER.indexOf(currentStatus) : -1;
  const isCancelled = currentStatus === 'CANCELLED';

  if (isCancelled) {
    return (
      <div className="flex items-center gap-2 py-2">
        <span className="w-3 h-3 rounded-full bg-accent-light0 flex-shrink-0" />
        <span className="text-sm text-accent font-medium">Pedido cancelado</span>
      </div>
    );
  }

  return (
    <ol className="relative border-l border-border ml-3 space-y-3">
      {STATUS_ORDER.map((s, idx) => {
        const isDone    = idx <= currentIndex;
        const isActive  = idx === currentIndex;
        const dot       = STATUS_DOT[s];
        const event     = history.find((h) => h.status === s);

        return (
          <li key={s} className="ml-5">
            <span className={`absolute -left-1.5 flex h-3 w-3 items-center justify-center rounded-full ring-2 ring-white ${isDone ? dot : 'bg-theme-hover'}`} />
            <p className={`text-xs font-medium ${isActive ? 'text-text-primary' : isDone ? 'text-text-primary' : 'text-text-muted'}`}>
              {STATUS_LABEL[s]}
            </p>
            {event && (
              <time className="text-xs text-text-muted">
                {new Date(event.updatedAt).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })}
              </time>
            )}
            {event?.description && (
              <p className="text-xs text-text-secondary mt-0.5">{event.description}</p>
            )}
          </li>
        );
      })}
    </ol>
  );
};
