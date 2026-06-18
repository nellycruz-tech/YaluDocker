// src/pages/Productos.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProductos, getMarcas } from '../services/api';
import { buscarConFallback } from '../utils/smartSearch'; // ← NUEVO
import ProductCard from '../components/ProductCard';
import CategoryBar from '../layouts/CategoryBar';
import ToastContainer from "../components/ui/toast";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getPageSize = () => (window.innerWidth < 768 ? 6 : 24);
const shuffleArray = (arr) => [...arr].sort(() => Math.random() - 0.5);

// ─── Sub-componentes locales ──────────────────────────────────────────────────
const SkeletonCard = ({ delay = 0 }) => (
  <div
    className="bg-theme-card rounded-xl overflow-hidden border border-border-light animate-pulse"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="aspect-square bg-theme-hover" />
    <div className="p-3 space-y-2">
      <div className="h-2.5 bg-theme-hover rounded w-1/3" />
      <div className="h-3.5 bg-theme-hover rounded w-4/5" />
      <div className="h-3.5 bg-theme-hover rounded w-3/5" />
      <div className="h-5   bg-theme-hover rounded w-2/5 mt-1" />
      <div className="h-8   bg-theme-hover rounded-lg mt-2" />
    </div>
  </div>
);
const SortIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);
const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="7 10 12 15 17 10" />
  </svg>
);
const FilterIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);
const XIcon = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

// ─── Constantes ───────────────────────────────────────────────────────────────
const ORDERING_OPTIONS = [
  { label: 'Más relevante', value: '' },
  { label: 'Precio: menor a mayor', value: 'precio' },
  { label: 'Precio: mayor a menor', value: '-precio' },
  { label: 'Más reciente', value: '-id' },
  { label: 'Nombre A-Z', value: 'nombre' },
];

// ─── FilterSection ────────────────────────────────────────────────────────────
const FilterSection = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border-light last:border-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between py-3 px-4 text-[13px] font-semibold text-text-primary hover:bg-theme-page transition-colors"
      >
        {title}
        <span className={`transition-transform duration-200 text-text-muted ${open ? 'rotate-180' : ''}`}>
          <ChevronDownIcon />
        </span>
      </button>
      {open && <div className="pb-3 px-4">{children}</div>}
    </div>
  );
};

// ─── FilterPanelContent ───────────────────────────────────────────────────────
const FilterPanelContent = ({
  marcas, marcasLoading,
  marcaParam, precioMin, precioMax,
  inputMin, inputMax,
  setInputMin, setInputMax,
  setParam, aplicarPrecio, limpiarFiltros,
  activeFilterCount,
}) => (
  <div className="flex flex-col h-full">
    <FilterSection title="Marca">
      <div className="flex flex-col gap-1 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
        <button
          onClick={() => setParam('marca', '')}
          className={`text-left text-[13px] px-2 py-1.5 rounded-lg transition-colors ${!marcaParam ? 'bg-accent-light text-accent font-semibold' : 'text-text-secondary hover:bg-theme-page'}`}
        >
          Todas las marcas
        </button>
        {marcasLoading ? (
          <div className="space-y-1 mt-1">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-7 bg-theme-hover rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          marcas.map((m) => (
            <button
              key={m.id}
              onClick={() => setParam('marca', m.nombre)}
              className={`text-left text-[13px] px-2 py-1.5 rounded-lg transition-colors ${marcaParam === m.nombre ? 'bg-accent-light text-accent font-semibold' : 'text-text-secondary hover:bg-theme-page'}`}
            >
              {m.nombre}
            </button>
          ))
        )}
      </div>
    </FilterSection>

    <FilterSection title="Precio (S/)">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <input
            type="number" min="0" placeholder="Mín" value={inputMin}
            onChange={(e) => setInputMin(e.target.value)}
            className="border border-border rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-red-400 w-full"
          />
          <span className="text-text-muted text-sm flex-shrink-0">—</span>
          <input
            type="number" min="0" placeholder="Máx" value={inputMax}
            onChange={(e) => setInputMax(e.target.value)}
            className="border border-border rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-red-400 w-full"
          />
        </div>
        <button
          onClick={aplicarPrecio}
          className="w-full bg-gray-800 text-white py-1.5 rounded-lg text-xs font-medium hover:bg-theme-card transition-colors"
        >
          Aplicar
        </button>
        {(precioMin || precioMax) && (
          <p className="text-[11px] text-red-500 text-center">
            {precioMin && `S/ ${precioMin}`}{precioMin && precioMax && ' – '}{precioMax && `S/ ${precioMax}`}
          </p>
        )}
      </div>
    </FilterSection>

    {activeFilterCount > 0 && (
      <div className="mt-auto pt-4 px-4 pb-2">
        <button
          onClick={limpiarFiltros}
          className="w-full border border-red-200 text-accent py-2 rounded-xl text-sm font-medium hover:bg-accent-light transition-colors"
        >
          Limpiar filtros ({activeFilterCount})
        </button>
      </div>
    )}
  </div>
);

// ─── Componente principal ─────────────────────────────────────────────────────
const Productos = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const cat = searchParams.get('cat') || '';
  const marcaParam = searchParams.get('marca') || '';
  const precioMin = searchParams.get('precio_min') || '';
  const precioMax = searchParams.get('precio_max') || '';
  const tipoParam = searchParams.get('tipo') || '';

  const [ordering, setOrdering] = useState('');
  const [inputMin, setInputMin] = useState(precioMin);
  const [inputMax, setInputMax] = useState(precioMax);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [marcas, setMarcas] = useState([]);
  const [marcasLoading, setMarcasLoading] = useState(false);
  const [productos, setProductos] = useState([]);
  const [, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);
  const [skeletonCount] = useState(() => getPageSize());
  const [toasts, setToasts] = useState([]);



  const emitirToast = useCallback((tipo, msg) => {
    setToasts(prev => [...prev, { id: Date.now(), tipo, msg }]);
  }, []);
  const cerrarToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const pageRef = useRef(1);
  const sentinelRef = useRef(null);
  const fetchingRef = useRef(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const close = () => setDrawerOpen(false);
    window.addEventListener('scroll', close, { passive: true });
    return () => window.removeEventListener('scroll', close);
  }, [drawerOpen]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  useEffect(() => {
    let isMounted = true;
    const cargarMarcas = async () => {
      try {
        setMarcasLoading(true);
        const res = await getMarcas();
        if (!isMounted) return;
        const data = res.data?.results ?? res.data;
        setMarcas(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error al cargar marcas:", err);
        if (isMounted) setMarcas([]);
      } finally {
        if (isMounted) setMarcasLoading(false);
      }
    };
    cargarMarcas();
    return () => { isMounted = false; };
  }, []);

  // ── fetchProductos con fallback inteligente ──────────────────────────────
  const fetchProductos = useCallback(
    async (pageNum, reset = false) => {
      if (fetchingRef.current) return;
      fetchingRef.current = true;
      setLoading(true);
      setError(null);
      if (reset) setInitialLoading(true);

      try {
        const pageSize = getPageSize();

        // — Determinar qué término usar —
        // Solo aplicamos fallback en la primera página y cuando hay término de búsqueda
        let terminoBusqueda = search;
        if (search && pageNum === 1) {
          const { terminoUsado } = await buscarConFallback(search, 1);
          // terminoUsado viene vacío solo si no hay resultados para ninguna variante
          if (terminoUsado && terminoUsado !== search) {
            terminoBusqueda = terminoUsado;
          }
        }

        const params = { page: pageNum, page_size: pageSize };
        if (terminoBusqueda) params.search = terminoBusqueda;
        if (cat) params.categoria = cat;
        if (marcaParam) params.marca = marcaParam;
        if (precioMin) params.precio_min = precioMin;
        if (precioMax) params.precio_max = precioMax;
        if (tipoParam) params.tipo_publicacion = tipoParam;
        if (ordering) params.ordering = ordering;

        const res = await getProductos(params);
        const data = res.data;
        let list = data?.results ?? (Array.isArray(data) ? data : []);
        const count = data?.count ?? list.length;

        if (!ordering) list = shuffleArray(list);

        setTotalCount(count);
        setProductos((prev) => (reset ? list : [...prev, ...list]));
        setHasMore(data?.next != null);
      } catch (err) {
        setError('No pudimos cargar los productos. Verifica tu conexión.');
        console.error(err);
      } finally {
        setLoading(false);
        setInitialLoading(false);
        fetchingRef.current = false;
      }
    },
    [search, cat, marcaParam, precioMin, precioMax, tipoParam, ordering, setTotalCount]
  );

  useEffect(() => {
    pageRef.current = 1;
    const t = setTimeout(() => fetchProductos(1, true), 0);
    return () => clearTimeout(t);
  }, [fetchProductos]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          pageRef.current += 1;
          fetchProductos(pageRef.current);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, fetchProductos]);

  const setParam = useCallback((key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value); else next.delete(key);
      return next;
    });
  }, [setSearchParams]);

  const limpiarFiltros = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams();
      if (prev.get('search')) next.set('search', prev.get('search'));
      return next;
    });
    setOrdering('');
    setInputMin('');
    setInputMax('');
  }, [setSearchParams]);

  const aplicarPrecio = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (inputMin) next.set('precio_min', inputMin); else next.delete('precio_min');
      if (inputMax) next.set('precio_max', inputMax); else next.delete('precio_max');
      return next;
    });
  }, [inputMin, inputMax, setSearchParams]);

  const activeFilterCount = [marcaParam, precioMin, precioMax, cat].filter(Boolean).length;

  const chips = [
    cat && { label: `Categoría: ${cat}`, onRemove: () => setParam('cat', '') },
    marcaParam && { label: `Marca: ${marcaParam}`, onRemove: () => setParam('marca', '') },
    precioMin && { label: `Desde S/ ${precioMin}`, onRemove: () => setParam('precio_min', '') },
    precioMax && { label: `Hasta S/ ${precioMax}`, onRemove: () => setParam('precio_max', '') },
  ].filter(Boolean);

  const filterPanelProps = {
    marcas, marcasLoading,
    marcaParam, precioMin, precioMax,
    inputMin, inputMax,
    setInputMin, setInputMax,
    setParam, aplicarPrecio, limpiarFiltros,
    activeFilterCount,
  };

  return (
    <div className="min-h-screen bg-theme-page flex flex-col pb-16 md:pb-0">
      <ToastContainer toasts={toasts} onClose={cerrarToast} />
      <CategoryBar />

      <div className="flex flex-1 w-full">
        {/* SIDEBAR DESKTOP */}
        <aside className="hidden md:flex flex-col w-56 lg:w-60 xl:w-64 flex-shrink-0 border-r border-border bg-theme-card sticky top-0 h-screen overflow-y-auto">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-border-light">
            <div className="flex items-center gap-2 text-[13px] font-bold text-text-primary">
              <FilterIcon />Filtros
            </div>
            {activeFilterCount > 0 && (
              <button onClick={limpiarFiltros} className="text-[11px] text-red-500 hover:text-red-700 font-medium">
                Limpiar ({activeFilterCount})
              </button>
            )}
          </div>
          <FilterPanelContent {...filterPanelProps} />
        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <main className="flex-1 min-w-0 px-3 md:px-5 pt-4 pb-4">

          {/* Barra superior */}
          <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
            <div>
              {search && (
                <p className="text-[12px] text-text-muted mb-0.5">
                  Resultados para: <strong className="text-text-primary">&ldquo;{search}&rdquo;</strong>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setDrawerOpen(true)}
                className="md:hidden flex items-center gap-1.5 border rounded-lg px-3 py-1.5 text-[13px] font-medium border-border text-text-secondary bg-theme-card hover:border-red-400 transition-colors"
              >
                <FilterIcon />Filtros
                {activeFilterCount > 0 && (
                  <span className="bg-red-600 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-2 text-[13px]">
                <SortIcon />
                <span className="text-text-secondary hidden sm:inline">Ordenar:</span>
                <div className="relative">
                  <select
                    value={ordering}
                    onChange={(e) => setOrdering(e.target.value)}
                    className="border border-border rounded-lg pl-3 pr-8 py-1.5 text-[13px] outline-none focus:border-red-500 bg-theme-card cursor-pointer appearance-none"
                  >
                    {ORDERING_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
                    <ChevronDownIcon />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chips de filtros activos */}
          {chips.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {chips.map((chip) => (
                <span key={chip.label} className="flex items-center gap-1.5 bg-accent-light text-red-700 border border-red-200 rounded-full px-3 py-1 text-xs font-medium">
                  {chip.label}
                  <button onClick={chip.onRemove} className="hover:text-red-900 transition-colors"><XIcon /></button>
                </span>
              ))}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="text-4xl mb-4">😕</div>
              <p className="text-text-secondary mb-4">{error}</p>
              <button onClick={() => fetchProductos(1, true)} className="bg-red-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-red-700 transition-colors">
                Reintentar
              </button>
            </div>
          )}

          {/* Skeletons */}
          {initialLoading && !error && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 md:gap-4">
              {Array.from({ length: skeletonCount }).map((_, i) => (
                <SkeletonCard key={i} delay={i * 40} />
              ))}
            </div>
          )}

          {/* Grid de productos */}
          {!initialLoading && !error && productos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 md:gap-4">
              {productos.map((producto, i) => (
                <ProductCard
                  key={producto.id}
                  producto={producto}
                  animationDelay={Math.min(i * 40, 400)}
                  emitirToast={emitirToast}
                />
              ))}
              {loading && Array.from({ length: getPageSize() === 6 ? 6 : 8 }).map((_, i) => (
                <SkeletonCard key={`sk-${i}`} delay={i * 40} />
              ))}
            </div>
          )}

          {/* Sin resultados */}
          {!initialLoading && !error && productos.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">No encontramos productos</h3>
              <p className="text-sm text-text-muted mb-6 max-w-sm">
                {search
                  ? `No hay resultados para "${search}". Intenta con otro término.`
                  : chips.length > 0
                    ? 'Ningún producto coincide con los filtros aplicados.'
                    : 'No hay productos en esta categoría por ahora.'}
              </p>
              <button onClick={limpiarFiltros} className="bg-red-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-red-700 transition-colors">
                {chips.length > 0 ? 'Limpiar filtros' : 'Ver todos los productos'}
              </button>
            </div>
          )}

          {/* Sentinel infinite scroll */}
          {hasMore && !error && (
            <div ref={sentinelRef} className="flex justify-center py-8">
              {loading && !initialLoading && (
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.3" />
                    <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                  </svg>
                  Cargando más productos...
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* DRAWER MÓVIL */}
      <div
        className={`md:hidden fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setDrawerOpen(false)}
      />
      <div
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-theme-card rounded-t-2xl shadow-2xl transition-transform duration-300 ease-out flex flex-col"
        style={{ maxHeight: '85vh', transform: drawerOpen ? 'translateY(0)' : 'translateY(100%)' }}
      >
        <div className="flex-shrink-0">
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 bg-theme-hover rounded-full" />
          </div>
          <div className="flex items-center justify-between px-4 py-3 border-b border-border-light">
            <div className="flex items-center gap-2 text-[14px] font-bold text-text-primary">
              <FilterIcon />Filtros
              {activeFilterCount > 0 && (
                <span className="bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">
                  {activeFilterCount}
                </span>
              )}
            </div>
            <button onClick={() => setDrawerOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-theme-hover text-text-secondary hover:bg-theme-hover transition-colors">
              <XIcon size={14} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <FilterPanelContent {...filterPanelProps} />
        </div>
        <div className="flex-shrink-0 px-4 py-3 border-t border-border-light bg-theme-card">
          <div className="flex gap-3">
            {activeFilterCount > 0 && (
              <button onClick={() => { limpiarFiltros(); setDrawerOpen(false); }}
                className="flex-1 border border-border text-text-primary py-2.5 rounded-xl text-sm font-medium hover:bg-theme-page transition-colors">
                Limpiar
              </button>
            )}
            <button onClick={() => setDrawerOpen(false)}
              className="flex-1 bg-red-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors">
              Ver resultados
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Productos;