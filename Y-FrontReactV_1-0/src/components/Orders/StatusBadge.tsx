// src/components/Orders/StatusBadge.tsx
import React from 'react';
import type { OrderStatus } from '../../types/orders';
import { STATUS_LABEL, STATUS_COLOR, STATUS_DOT } from './orderConstants';

interface Props {
  status: OrderStatus;
  className?: string;
}

export const StatusBadge: React.FC<Props> = ({ status, className = '' }) => {
  const label = STATUS_LABEL[status] ?? status;
  const color = STATUS_COLOR[status] ?? 'bg-theme-hover text-text-secondary';
  const dot   = STATUS_DOT[status]   ?? 'bg-gray-400';

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${color} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
};
