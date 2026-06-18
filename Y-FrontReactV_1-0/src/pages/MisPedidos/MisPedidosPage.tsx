  // src/pages/MisPedidos/MisPedidosPage.tsx
  import React, { useEffect, useState } from 'react';
  import { getMisPedidos } from '../../services/ordersApi';
  import type { Order } from '../../types/orders';
  import { OrderCard } from '../../components/Orders/OrderCard';
  import { OrderSkeleton } from '../../components/Orders/OrderSkeleton';

  type FilterStatus = 'all' | 'active' | 'delivered' | 'cancelled';

  const FILTER_LABELS: Record<FilterStatus, string> = {
    all:       'Todos',
    active:    'Activos',
    delivered: 'Entregados',
    cancelled: 'Cancelados',
  };

  const ACTIVE_STATUSES = ['PENDING', 'PAID', 'PREPARING', 'READY', 'DISPATCHED', 'ON_THE_WAY', 'NEARBY'];

  function applyFilter(orders: Order[], filter: FilterStatus): Order[] {
    switch (filter) {
      case 'active':
        return orders.filter((o) => {
          const s = o.tracking?.status?.status;
          return s ? ACTIVE_STATUSES.includes(s) : true;
        });
      case 'delivered':
        return orders.filter((o) => o.tracking?.status?.status === 'DELIVERED');
      case 'cancelled':
        return orders.filter((o) => o.tracking?.status?.status === 'CANCELLED');
      default:
        return orders;
    }
  }

  const MisPedidosPage: React.FC = () => {
    const [orders,  setOrders]  = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error,   setError]   = useState<string | null>(null);
    const [filter,  setFilter]  = useState<FilterStatus>('all');

    useEffect(() => {
      let cancelled = false;
      setLoading(true);
      setError(null);

      getMisPedidos()
        .then((data) => { if (!cancelled) { setOrders(data); setLoading(false); } })
        .catch((err) => {
          if (!cancelled) {
            const msg = err?.response?.data?.error ?? 'No se pudo cargar tus pedidos. Intenta de nuevo.';
            setError(msg);
            setLoading(false);
          }
        });

      return () => { cancelled = true; };
    }, []);

    const filtered = applyFilter(orders, filter);

    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Encabezado */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-text-primary">Mis pedidos</h1>
          <p className="text-sm text-text-secondary mt-1">
            Revisa el estado y seguimiento de tus compras.
          </p>
        </div>

        {/* Filtros */}
        <div className="flex gap-2 flex-wrap mb-5">
          {(Object.keys(FILTER_LABELS) as FilterStatus[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors
                ${filter === f
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'bg-theme-hover text-text-secondary hover:bg-theme-hover'
                }`}
            >
              {FILTER_LABELS[f]}
            </button>
          ))}
        </div>

        {/* Estados de la vista */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <OrderSkeleton key={i} />)}
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">⚠️</div>
            <p className="text-text-secondary font-medium">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition"
            >
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🛍️</div>
            <p className="text-text-primary font-medium text-lg">Aún no tienes pedidos</p>
            <p className="text-text-muted text-sm mt-1">Cuando realices una compra, aparecerá aquí.</p>
            <a
              href="/productos"
              className="inline-block mt-5 px-5 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition"
            >
              Ir a la tienda
            </a>
          </div>
        )}

        {!loading && !error && orders.length > 0 && filtered.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-secondary text-sm">No hay pedidos en esta categoría.</p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    );
  };

  export default MisPedidosPage;
