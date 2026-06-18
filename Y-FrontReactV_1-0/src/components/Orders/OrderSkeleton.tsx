// src/components/Orders/OrderSkeleton.tsx
import React from 'react';

export const OrderSkeleton: React.FC = () => (
  <div className="bg-theme-card rounded-xl shadow-sm border border-border-light p-4 animate-pulse space-y-3">
    <div className="flex justify-between items-center">
      <div className="space-y-1">
        <div className="h-3 w-24 bg-theme-hover rounded" />
        <div className="h-3 w-16 bg-theme-hover rounded" />
      </div>
      <div className="flex gap-2 items-center">
        <div className="h-5 w-20 bg-theme-hover rounded-full" />
        <div className="h-4 w-14 bg-theme-hover rounded" />
      </div>
    </div>
    <div className="flex gap-2 pt-1">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-2 bg-theme-page rounded-lg p-2">
          <div className="w-8 h-8 bg-theme-hover rounded" />
          <div className="space-y-1">
            <div className="h-2.5 w-24 bg-theme-hover rounded" />
            <div className="h-2 w-8 bg-theme-hover rounded" />
          </div>
        </div>
      ))}
    </div>
    <div className="h-8 bg-theme-hover rounded-b" />
  </div>
);
