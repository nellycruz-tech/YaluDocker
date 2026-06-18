import { useReducer, useEffect, useCallback, useState, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getProducto, getProductos } from '../services/api';
import { useCart } from '../context/useCart';
import CategoryBar from '../layouts/CategoryBar';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const estadoInicial = {
  producto: null, loading: true, error: null,
  galeriaImagenes: [],
};

function detalleReducer(state, action) {
  switch (action.type) {
    case 'FETCH_START': return { ...estadoInicial, loading: true };
    case 'FETCH_OK': return {
      ...state, loading: false, producto: action.payload,
      galeriaImagenes: action.payload.galeriaUrls || [],
    };
    case 'FETCH_ERROR': return { ...state, loading: false, error: action.payload };
    default: return state;
  }
}

const procesarImagenesProducto = (productoRaw) => {
  if (!productoRaw) return { imagenPrincipal: null, galeriaUrls: [] };
  let imagenesUrls = [], principal = null;
  if (productoRaw.imagenes?.length) {
    imagenesUrls = productoRaw.imagenes.map(img => img.imagen_url).filter(Boolean);
    const imgPrincipal = productoRaw.imagenes.find(img => img.es_principal === true);
    principal = imgPrincipal?.imagen_url || imagenesUrls[0];
  } else if (productoRaw.imagen) {
    principal = productoRaw.imagen;
    imagenesUrls = [productoRaw.imagen];
  }
  const urlsUnicas = [...new Set(imagenesUrls)];
  let galeriaFinal = urlsUnicas;
  if (principal && !galeriaFinal.includes(principal)) galeriaFinal = [principal, ...galeriaFinal];
  const normalizarUrl = (url) => !url ? null : url.startsWith('http') ? url : `${BASE_URL}${url}`;
  return { imagenPrincipal: normalizarUrl(principal), galeriaUrls: galeriaFinal.map(normalizarUrl).filter(Boolean) };
};

// ─── Iconos ───────────────────────────────────────────────────────────
const ArrowLeftIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 19l-7-7 7-7" />
  </svg>
);
const CartIcon = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);
const PackageIcon = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);
const ChevronRightIcon = ({ size = 10 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);
const capitalize = (str) => { const s = String(str ?? ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; };

// ─── Componentes de imagen (FUERA del render principal) ─────────────────
const ImagenPrincipal = ({ imagenActual, productoNombre, tieneStock, galeriaCompleta, activeIndex, galeriaImagenes, cambiarImagen, className = '' }) => (
  <div className={`relative bg-theme-card rounded-2xl overflow-hidden border border-black/10 dark:border-white/1 shadow-lg group ${className}`}>
    {imagenActual
      ? <img key={activeIndex} src={imagenActual} alt={productoNombre}
        className="w-full h-full object-contain p-3 md:p-5 transition-transform duration-500 group-hover:scale-[1.03] cursor-zoom-in"
        onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      : <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-text-muted text-sm">
        <PackageIcon size={48} /><span>Sin imagen</span>
      </div>
    }
    {!tieneStock && (
      <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px] flex items-center justify-center rounded-2xl">
        <span className="bg-gray-800/90 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow">Agotado</span>
      </div>
    )}
    {galeriaCompleta && (
      <>
        <button onClick={() => cambiarImagen(activeIndex === 0 ? galeriaImagenes.length - 1 : activeIndex - 1)}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full bg-theme-card/90 shadow-md flex items-center justify-center text-text-primary hover:bg-rose-600 hover:text-white transition-all opacity-0 group-hover:opacity-100 z-10">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <button onClick={() => cambiarImagen(activeIndex === galeriaImagenes.length - 1 ? 0 : activeIndex + 1)}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full bg-theme-card/90 shadow-md flex items-center justify-center text-text-primary hover:bg-rose-600 hover:text-white transition-all opacity-0 group-hover:opacity-100 z-10">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
        </button>
        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-[11px] font-semibold">
          {activeIndex + 1}/{galeriaImagenes.length}
        </div>
      </>
    )}
  </div>
);

const Thumbnails = ({ galeriaImagenes, activeIndex, cambiarImagen, vertical = false }) => (
  <div className={vertical
    ? 'flex flex-col gap-1.5 flex-shrink-0 overflow-y-auto custom-scrollbar'
    : 'flex gap-1.5 overflow-x-auto scrollbar-hide'
  } style={vertical ? { width: 80, maxHeight: 480 } : {}}>
    {galeriaImagenes.map((imgUrl, index) => (
      <button key={index} onClick={() => cambiarImagen(index)} type="button"
        className={`flex-shrink-0 overflow-hidden border-2 transition-all ${vertical ? 'w-[76px] h-[76px] rounded-xl' : 'w-14 h-14 rounded-lg'
          } ${index === activeIndex ? 'border-rose-500 ring-2 ring-rose-100' : 'border-black/10 dark:border-white/15 opacity-55 hover:opacity-100'}`}>
        <img src={imgUrl} alt="" className="w-full h-full object-cover" />
      </button>
    ))}
  </div>
);

// ─── Productos Similares ───────────────────────────────────────────────
const ProductosSimilares = ({ categoriaSlug, productoActualId }) => {
  const [similares, setSimilares] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!productoActualId) return;
    let activo = true;
    const cargarSimilares = async () => {
      try {
        let resultado = [];
        if (categoriaSlug) {
          const res = await getProductos({ categoria: categoriaSlug, page_size: 8 });
          const todos = Array.isArray(res.data) ? res.data : res.data.results || [];
          resultado = todos.filter(p => String(p.id) !== String(productoActualId));
        }
        if (resultado.length < 4) {
          const res = await getProductos({ page_size: 20 });
          const todos = Array.isArray(res.data) ? res.data : res.data.results || [];
          const aleatorios = todos.filter(p => String(p.id) !== String(productoActualId)).sort(() => Math.random() - 0.5);
          resultado = [...resultado, ...aleatorios.filter(p => !resultado.find(r => r.id === p.id))];
        }
        if (activo) setSimilares(resultado.slice(0, 8));
      } catch (error) {
        console.error('Error cargando productos similares:', error);
      } finally {
        if (activo) setCargando(false);
      }
    };
    cargarSimilares();
    return () => { activo = false; };
  }, [categoriaSlug, productoActualId]);

  if (cargando && similares.length === 0) return (
    <div className="flex items-center justify-center py-8 text-sm text-text-muted gap-2">
      <div className="w-5 h-5 border-2 border-rose-200 border-t-rose-500 rounded-full animate-spin" />
      Cargando similares...
    </div>
  );
  if (similares.length === 0) return null;

  // Solo en móvil: si hay exactamente 5 tarjetas visibles (2 cols), agregar la 6ta de relleno
  // Si hay 6 exactas, agregar una 7ma que ocupe 2 cols
  const mostrarTarjetaExtra = similares.length === 5;
  const mostrarTarjetaDoble = similares.length === 6;

  return (
    <section className="max-w-screen-2xl mx-auto px-4 lg:px-8 py-6 md:py-8 border-t border-border-light">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-5 h-px bg-rose-400" />
          <span className="text-xs font-bold uppercase tracking-widest text-text-secondary">También te puede interesar</span>
        </div>
        <Link to="/productos" className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors">
          Ver todos <ChevronRightIcon size={11} />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
        {similares.map(p => {
          const imagenUrl = p.imagenes?.find(i => i.es_principal)?.imagen_url || p.imagenes?.[0]?.imagen_url || p.imagen || null;
          const precioFormato = parseFloat(p.precio || 0).toFixed(2);
          const enStock = p.stock == null || p.stock > 0;
          return (
            <Link key={p.id} to={`/productos/${p.id}`}
              className="group bg-theme-card rounded-2xl border border-border-light shadow-sm overflow-hidden hover:shadow-md hover:border-border hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
              <div className="relative aspect-square bg-theme-page overflow-hidden">
                {imagenUrl
                  ? <img src={imagenUrl} alt={p.nombre} className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300" />
                  : <div className="w-full h-full flex items-center justify-center"><PackageIcon size={28} /></div>
                }
                {!enStock && (
                  <span className="absolute top-2 right-2 text-[10px] font-bold uppercase bg-gray-800/80 text-white px-2 py-0.5 rounded-full">Agotado</span>
                )}
              </div>
              <div className="p-3 flex flex-col gap-1 flex-1">
                <p className="text-xs font-semibold text-text-primary line-clamp-2 leading-snug group-hover:text-rose-600 transition-colors">{p.nombre}</p>
                <span className="text-sm font-extrabold text-rose-600 mt-auto">S/. {precioFormato}</span>
              </div>
            </Link>
          );
        })}

        {/* Tarjeta de relleno en móvil cuando hay 5 productos (2 cols = fila incompleta) */}
        {mostrarTarjetaExtra && (
          <Link to="/productos"
            className="group bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl border border-rose-100 shadow-sm overflow-hidden hover:shadow-md hover:border-rose-200 transition-all duration-200 flex flex-col items-center justify-center aspect-[3/4] md:hidden">
            <div className="flex flex-col items-center gap-2 p-4 text-center">
              <div className="w-10 h-10 rounded-full bg-theme-card flex items-center justify-center shadow-sm">
                <ChevronRightIcon size={16} />
              </div>
              <span className="text-xs font-semibold text-rose-600">Explorar más en el catálogo</span>
            </div>
          </Link>
        )}

        {/* Tarjeta doble en móvil cuando hay 6 productos exactos (2 cols = 3 filas completas) */}
        {mostrarTarjetaDoble && (
          <Link to="/productos"
            className="group bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl border border-rose-100 shadow-sm overflow-hidden hover:shadow-md hover:border-rose-200 transition-all duration-200 flex items-center justify-center col-span-2 md:hidden">
            <div className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 rounded-full bg-theme-card flex items-center justify-center shadow-sm">
                <ChevronRightIcon size={16} />
              </div>
              <span className="text-sm font-semibold text-rose-600">Explorar más en el catálogo</span>
            </div>
          </Link>
        )}
      </div>
    </section>
  );
};

// ─── Selector de Cantidad (reutilizable) ─────────────────────────────
// ✅ CORREGIDO: Ocultar flechas nativas + manejo robusto de cantidad
const SelectorCantidad = ({ cantidad, setCantidad, stockMax, setError, compacto = false }) => {
  const incrementar = () => {
    const current = parseInt(cantidad, 10) || 1;
    if (current >= stockMax) { setError?.(`Máx. ${stockMax}`); return; }
    setCantidad(current + 1);
    setError?.('');
  };

  const decrementar = () => {
    const current = parseInt(cantidad, 10) || 1;
    if (current <= 1) { setError?.('Mín. 1'); return; }
    setCantidad(current - 1);
    setError?.('');
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    if (val === '') { setCantidad(''); return; }
    const num = parseInt(val, 10);
    if (isNaN(num)) return;
    if (num < 1) { setError?.('Mín. 1'); setCantidad(1); }
    else if (num > stockMax) { setError?.(`Máx. ${stockMax}`); setCantidad(stockMax); }
    else { setError?.(''); setCantidad(num); }
  };

  const btnClass = compacto
    ? "w-8 h-8 rounded-lg border border-border bg-theme-card flex items-center justify-center text-text-secondary text-base font-bold hover:border-rose-400 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 select-none"
    : "w-9 h-9 rounded-lg border border-border bg-theme-card flex items-center justify-center text-text-secondary text-lg font-bold hover:border-rose-400 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 select-none";

  const inputClass = compacto
    ? "w-14 h-8 text-center text-base font-bold text-text-primary border border-border rounded-lg focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
    : "w-16 h-9 text-center text-base font-bold text-text-primary border border-border rounded-lg focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

  return (
    <div className="flex items-center gap-2">
      <button onClick={decrementar} disabled={(parseInt(cantidad, 10) || 1) <= 1} className={btnClass}>−</button>
      <input
        type="number"
        value={cantidad}
        onChange={handleInputChange}
        min="1"
        max={stockMax}
        className={inputClass}
        inputMode="numeric"
        pattern="[0-9]*"
      />
      <button onClick={incrementar} disabled={(parseInt(cantidad, 10) || 1) >= stockMax} className={btnClass}>+</button>
    </div>
  );
};

// ─── Drawer de Cantidad (solo móvil) ──────────────────────────────────
// ✅ CORREGIDO: useEffect para resetear al abrir
const CantidadDrawer = ({ abierto, onCerrar, producto, imagenActual, onConfirmar, stockMax, tieneStock }) => {
  const [cantidadDrawer, setCantidadDrawer] = useState(1);
  const [error, setError] = useState('');

  // Reset cuando se abre el drawer
  if (abierto && cantidadDrawer !== 1) {
    setCantidadDrawer(1);
    setError('');
  }

  if (!abierto) return null;

  const precioTotal = (parseFloat(producto?.precio || 0) * (parseInt(cantidadDrawer, 10) || 1)).toFixed(2);

  const handleConfirmar = () => {
    const final = parseInt(cantidadDrawer, 10) || 1;
    if (final < 1) { setError('Mín. 1'); return; }
    if (final > stockMax) { setError(`Máx. ${stockMax}`); return; }
    onConfirmar(final);
    onCerrar();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:hidden">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCerrar} />
      <div className="relative w-full bg-theme-card shadow-2xl rounded-t-2xl max-h-[75vh] overflow-y-auto">
        <div className="w-full flex justify-center pt-2.5 pb-1">
          <div className="w-8 h-1 bg-gray-300 rounded-full" />
        </div>
        <div className="px-4 pt-2 pb-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-text-primary">Añadir al carrito</h3>
            <button onClick={onCerrar} className="w-7 h-7 rounded-full bg-theme-hover flex items-center justify-center text-text-muted hover:bg-theme-hover transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-3 p-2.5 bg-theme-page rounded-xl">
            <div className="w-12 h-12 rounded-lg bg-theme-card border border-border overflow-hidden flex-shrink-0">
              {imagenActual ? (
                <img src={imagenActual} alt={producto?.nombre} className="w-full h-full object-contain p-0.5" />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><PackageIcon size={20} /></div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-text-primary truncate leading-tight">{producto?.nombre}</p>
              <p className="text-xs text-text-secondary mt-0.5">S/. {parseFloat(producto?.precio || 0).toFixed(2)} c/u</p>
              {producto?.stock != null && <p className="text-[11px] text-emerald-600 font-medium">{producto.stock} disp.</p>}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Cantidad</span>
              {error && <span className="text-[11px] font-medium text-red-500">{error}</span>}
            </div>
            <div className="flex items-center justify-between">
              <SelectorCantidad
                cantidad={cantidadDrawer}
                setCantidad={setCantidadDrawer}
                stockMax={stockMax}
                setError={setError}
                compacto={true}
              />
              <div className="text-right">
                <span className="text-xs text-text-muted">Total</span>
                <p className="text-xl font-extrabold text-rose-600 leading-none">S/. {precioTotal}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button onClick={handleConfirmar} disabled={!tieneStock}
              className="group relative w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white font-semibold text-sm rounded-xl shadow-lg shadow-rose-500/20 hover:shadow-xl active:scale-[0.98] transition-all overflow-hidden disabled:from-gray-300 disabled:to-gray-300">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-theme-card/15 to-transparent" />
              <CartIcon size={16} />
              Confirmar y añadir
            </button>
            <button onClick={onCerrar} className="w-full py-2 text-xs font-medium text-text-muted hover:text-text-secondary transition-colors">Cancelar</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Componente principal ──────────────────────────────────────────────
const ProductoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agregarItem } = useCart();
  const [state, dispatch] = useReducer(detalleReducer, estadoInicial);
  const { producto, loading, error, galeriaImagenes } = state;
  const [activeIndex, setActiveIndex] = useState(0);
  const intervalRef = useRef(null);
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [cantidadDesktop, setCantidadDesktop] = useState(1);
  const [errorDesktop, setErrorDesktop] = useState('');

  useEffect(() => {
    if (!id) return;
    dispatch({ type: 'FETCH_START' });
    getProducto(id)
      .then((res) => {
        const { imagenPrincipal, galeriaUrls } = procesarImagenesProducto(res.data);
        dispatch({ type: 'FETCH_OK', payload: { ...res.data, imagenPrincipal, galeriaUrls } });
      })
      .catch((err) => dispatch({
        type: 'FETCH_ERROR',
        payload: err.response?.status === 404 ? 'Producto no encontrado.' : 'Error al cargar el producto.',
      }));
  }, [id]);

  // Reset cuando cambia la galería
  if (activeIndex !== 0 && galeriaImagenes?.length > 0) {
    setActiveIndex(0);
  }

  // Reset cuando cambia el producto
  if (cantidadDesktop !== 1 || errorDesktop !== '') {
    setCantidadDesktop(1);
    setErrorDesktop('');
  }

  const iniciarInterval = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!galeriaImagenes?.length || galeriaImagenes.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setActiveIndex(prev => prev === galeriaImagenes.length - 1 ? 0 : prev + 1);
    }, 10000);
  }, [galeriaImagenes]);

  useEffect(() => { iniciarInterval(); return () => clearInterval(intervalRef.current); }, [iniciarInterval]);

  const cambiarImagen = useCallback((idx) => {
    setActiveIndex(idx);
    iniciarInterval();
  }, [iniciarInterval]);

  const tieneStock = producto?.stock == null || producto?.stock > 0;
  const stockMax = producto?.stock ?? 99;
  const imagenActual = galeriaImagenes?.[activeIndex] || producto?.imagenPrincipal || producto?.imagen;
  const precio = parseFloat(producto?.precio || 0).toFixed(2);
  const _cat = producto?.categoria;
  const categoriaSlug = _cat && typeof _cat === 'object' ? String(_cat.nombre ?? '').toLowerCase() : String(_cat ?? '').toLowerCase();
  const categoriaNombre = _cat && typeof _cat === 'object' ? String(_cat.nombre ?? '') : String(_cat ?? '');
  const marcaNombre = producto?.marca && typeof producto.marca === 'object' ? String(producto.marca.nombre ?? '') : String(producto?.marca ?? '');

  const abrirDrawer = () => { if (!tieneStock) return; setDrawerAbierto(true); };

  const agregarDesktop = () => {
    const final = parseInt(cantidadDesktop, 10) || 1;
    if (final < 1) { setErrorDesktop('Mín. 1'); return; }
    if (final > stockMax) { setErrorDesktop(`Máx. ${stockMax}`); return; }
    agregarItem({ id: producto.id, nombre: producto.nombre, precio: parseFloat(producto.precio), imagen: imagenActual, cantidad: final });
    setCantidadDesktop(1);
    setErrorDesktop('');
  };

  const confirmarDrawer = (cantidadFinal) => {
    agregarItem({ id: producto.id, nombre: producto.nombre, precio: parseFloat(producto.precio), imagen: imagenActual, cantidad: cantidadFinal });
  };

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-theme-page via-theme-card to-theme-hover/50">
      <CategoryBar />
      <div className="flex flex-col items-center justify-center gap-4 py-32 text-text-muted text-sm">
        <div className="w-12 h-12 border-4 border-rose-200 border-t-rose-500 rounded-full animate-spin" />
        <span className="font-medium text-text-secondary">Cargando producto...</span>
      </div>
    </div>
  );

  if (error || !producto) return (
    <div className="min-h-screen bg-gradient-to-br from-theme-page via-theme-card to-theme-hover/50">
      <CategoryBar />
      <div className="flex flex-col items-center justify-center gap-4 py-32 text-center px-4">
        <div className="w-16 h-16 rounded-full bg-theme-hover flex items-center justify-center"><PackageIcon size={32} /></div>
        <h2 className="text-base font-semibold text-text-primary">{error || 'Producto no encontrado'}</h2>
        <button onClick={() => navigate(-1)} className="px-4 py-2 bg-theme-card rounded-full border border-border text-sm font-medium text-text-secondary hover:text-rose-600 hover:border-rose-300 transition-colors">← Volver</button>
      </div>
    </div>
  );

  const chips = [
    tieneStock
      ? { label: `${producto.stock != null ? `${producto.stock} uds` : 'En stock'}`, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
      : { label: 'Agotado', color: 'text-red-700 bg-accent-light border-red-200' },
    categoriaNombre && { label: capitalize(categoriaNombre), color: 'text-blue-700 bg-blue-50 border-blue-200' },
    marcaNombre && { label: marcaNombre, color: 'text-amber-700 bg-amber-50 border-amber-200' },
    { label: `SKU #${producto.id}`, color: 'text-text-secondary bg-theme-page border-border' },
  ].filter(Boolean);

  const galeriaCompleta = galeriaImagenes?.length > 1;
  const precioTotalDesktop = (parseFloat(producto?.precio || 0) * (parseInt(cantidadDesktop, 10) || 1)).toFixed(2);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-theme-page via-theme-card to-theme-hover/50 flex flex-col pb-16 md:pb-0">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-emerald-100/40 dark:from-emerald-500/10 to-teal-50/20 dark:to-teal-400/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-amber-50/30 dark:from-amber-500/10 to-orange-100/20 dark:to-orange-400/5 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <CategoryBar />

      {/* Drawer solo móvil */}
      <CantidadDrawer
        abierto={drawerAbierto}
        onCerrar={() => setDrawerAbierto(false)}
        producto={producto}
        imagenActual={imagenActual}
        onConfirmar={confirmarDrawer}
        stockMax={stockMax}
        tieneStock={tieneStock}
      />

      {/* ── MÓVIL ────────────────────────────────────── */}
      <div className="md:hidden relative flex-1">
        <div className="sticky top-0 z-30 bg-theme-card/85 backdrop-blur-md border-b border-border-light px-4 py-2.5 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-full bg-theme-hover flex items-center justify-center text-text-secondary active:bg-theme-hover transition-colors flex-shrink-0">
            <ArrowLeftIcon size={15} />
          </button>
          <span className="text-sm font-semibold text-text-primary truncate flex-1">{producto.nombre}</span>
          {!tieneStock && <span className="text-[10px] font-bold text-accent bg-accent-light px-2 py-0.5 rounded-full uppercase flex-shrink-0">Agotado</span>}
        </div>

        <div className="px-3 pt-3">
          <ImagenPrincipal
            imagenActual={imagenActual}
            productoNombre={producto.nombre}
            tieneStock={tieneStock}
            galeriaCompleta={galeriaCompleta}
            activeIndex={activeIndex}
            galeriaImagenes={galeriaImagenes}
            cambiarImagen={cambiarImagen}
            className="aspect-[16/10] max-h-[320px]"
          />
        </div>

        {galeriaCompleta && (
          <div className="px-3 pt-2">
            <Thumbnails
              galeriaImagenes={galeriaImagenes}
              activeIndex={activeIndex}
              cambiarImagen={cambiarImagen}
            />
          </div>
        )}

        {galeriaCompleta && (
          <div className="flex justify-center gap-1.5 pt-2">
            {galeriaImagenes.map((_, idx) => (
              <button key={idx} onClick={() => cambiarImagen(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeIndex ? 'w-5 bg-rose-400' : 'w-1.5 bg-gray-300'}`} />
            ))}
          </div>
        )}

        <div className="px-4 pt-4 pb-8 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-5 h-px bg-rose-400" />
            <span className="text-[10px] font-bold text-rose-500 tracking-widest uppercase">Detalle del producto</span>
          </div>

          <h1 className="text-xl font-extrabold text-text-primary tracking-tight leading-tight">{producto.nombre}</h1>

          <div className="flex flex-wrap gap-1.5">
            {chips.map((chip, i) => (
              <span key={i} className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full border ${chip.color}`}>
                {chip.label}
              </span>
            ))}
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-base font-bold text-rose-600">S/.</span>
            <span className="text-4xl font-extrabold text-rose-600 leading-none">{precio}</span>
          </div>

          <hr className="border-border-light" />

          {producto.descripcion ? (
            <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">{producto.descripcion}</p>
          ) : (
            <p className="text-sm text-text-muted italic">Sin descripción disponible.</p>
          )}

          <hr className="border-border-light" />

          <button
            className="group relative w-full flex items-center justify-center gap-3 py-3.5 px-8 bg-gradient-to-r from-rose-600 to-pink-600 text-white font-semibold text-base rounded-xl shadow-lg shadow-rose-500/20 hover:shadow-xl hover:shadow-rose-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 overflow-hidden disabled:from-gray-300 disabled:to-gray-300 disabled:shadow-none disabled:cursor-not-allowed"
            disabled={!tieneStock} type="button" onClick={abrirDrawer}>
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-theme-card/15 to-transparent" />
            <CartIcon size={18} />
            {tieneStock ? 'Agregar al carrito' : 'No disponible'}
          </button>
        </div>
      </div>

      {/* ── DESKTOP ─────────────────────────────────── */}
      <div className="hidden md:block relative max-w-screen-2xl mx-auto px-6 lg:px-10 py-6 w-full flex-1">
        <div className="flex items-center justify-between mb-6">
          <nav className="flex items-center gap-1.5 text-xs text-text-muted">
            <Link to="/productos" className="hover:text-rose-500 transition-colors">Productos</Link>
            {categoriaSlug && (<><ChevronRightIcon /><Link to={`/productos?cat=${encodeURIComponent(categoriaSlug)}`} className="hover:text-rose-500 transition-colors">{capitalize(categoriaSlug)}</Link></>)}
            <ChevronRightIcon />
            <span className="text-text-secondary font-medium truncate max-w-[200px]">{producto.nombre}</span>
          </nav>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-1 items-start">
          <div className="lg:col-span-6">
            <div className="flex gap-2.5">
              {galeriaCompleta && (
                <Thumbnails
                  galeriaImagenes={galeriaImagenes}
                  activeIndex={activeIndex}
                  cambiarImagen={cambiarImagen}
                  vertical={true}
                />
              )}
              <div className="flex-1 max-w-xl mx-auto">
                <ImagenPrincipal
                  imagenActual={imagenActual}
                  productoNombre={producto.nombre}
                  tieneStock={tieneStock}
                  galeriaCompleta={galeriaCompleta}
                  activeIndex={activeIndex}
                  galeriaImagenes={galeriaImagenes}
                  cambiarImagen={cambiarImagen}
                  className="aspect-[4/3] max-h-[480px]"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 sticky top-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <span className="w-5 h-px bg-rose-400" />
                <span className="text-[10px] font-bold text-rose-500 tracking-widest uppercase">Detalle del producto</span>
              </div>

              <h1 className="text-2xl lg:text-3xl font-extrabold text-text-primary tracking-tight leading-tight">{producto.nombre}</h1>

              <div className="flex flex-wrap gap-1.5">
                {chips.map((chip, i) => (
                  <span key={i} className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full border ${chip.color}`}>
                    {chip.label}
                  </span>
                ))}
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-base font-bold text-rose-600">S/.</span>
                <span className="text-4xl lg:text-5xl font-extrabold text-rose-600 leading-none">{precio}</span>
              </div>

              <hr className="border-border-light" />

              {producto.descripcion ? (
                <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">{producto.descripcion}</p>
              ) : (
                <p className="text-sm text-text-muted italic">Sin descripción disponible.</p>
              )}

              <hr className="border-border-light" />

              {tieneStock && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Cantidad</span>
                    {errorDesktop && <span className="text-xs font-medium text-red-500">{errorDesktop}</span>}
                  </div>

                  <div className="flex items-center gap-4">
                    <SelectorCantidad
                      cantidad={cantidadDesktop}
                      setCantidad={setCantidadDesktop}
                      stockMax={stockMax}
                      setError={setErrorDesktop}
                    />
                    <div className="text-right">
                      <span className="text-xs text-text-muted">Total estimado</span>
                      <p className="text-2xl font-extrabold text-rose-600 leading-none">S/. {precioTotalDesktop}</p>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={agregarDesktop}
                disabled={!tieneStock}
                className="group relative w-full flex items-center justify-center gap-3 py-3.5 bg-gradient-to-r from-rose-600 to-pink-600 text-white font-semibold text-base rounded-xl shadow-lg shadow-rose-500/20 hover:shadow-xl hover:shadow-rose-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 overflow-hidden disabled:from-gray-300 disabled:to-gray-300 disabled:shadow-none disabled:cursor-not-allowed">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-theme-card/15 to-transparent" />
                <CartIcon size={18} />
                {tieneStock ? 'Añadir al carrito' : 'No disponible'}
              </button>

              <div className="flex items-center gap-2 text-xs text-text-muted mt-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span>Envío seguro y rápido</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ProductosSimilares categoriaSlug={categoriaSlug} productoActualId={id} />

      <style>{`
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 20px; }
      `}</style>
    </div>
  );
};

export default ProductoDetalle;