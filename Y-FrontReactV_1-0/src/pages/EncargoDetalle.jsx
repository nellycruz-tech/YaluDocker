import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ComentariosSection from '../components/ComentariosSection';
import { getTrabajo, getTrabajosRelacionados, getTrabajos } from '../services/api';
import TrabajoCard from '../components/TrabajoCard';
import ToastContainer from "../components/ui/toast";
import api from '../services/api';

const SugerenciasSection = ({ sugerenciasUnicas, cargandoSugerencias, tieneProductos }) => {
  if (sugerenciasUnicas.length === 0 && !cargandoSugerencias) return null;
  return (
    <div className="bg-theme-card rounded-2xl border border-black/10 dark:border-white/15 shadow-sm p-5">
      <h3 className="text-sm font-bold text-text-primary mb-3 flex items-center gap-2">
        <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        {tieneProductos ? 'Proyectos similares' : 'Otros encargos'}
      </h3>
      {cargandoSugerencias && sugerenciasUnicas.length === 0 ? (
        <div className="flex items-center justify-center py-6 text-sm text-text-muted">
          <svg className="animate-spin mr-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
            <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
          </svg>
          Cargando sugerencias...
        </div>
      ) : (
        <div className="space-y-3">
          {sugerenciasUnicas.map(item => (
            <Link key={item.id} to={`/encargos/${item.id}`}
              className="group flex gap-3 p-2.5 rounded-xl hover:bg-theme-page transition-colors border border-transparent hover:border-black/10 dark:border-white/15">
              <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-theme-hover">
                <img src={item.fotos?.[0]?.imagen_url || "/default-placeholder.jpg"} alt={item.titulo}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-text-primary group-hover:text-emerald-700 transition-colors line-clamp-2 leading-snug">
                  {item.titulo}
                </h4>
                {item.precio_desde && (
                  <p className="text-xs font-bold text-emerald-600 mt-1">
                    Desde S/. {parseFloat(item.precio_desde).toFixed(2)}
                  </p>
                )}
                <p className="text-[11px] text-text-muted mt-0.5 line-clamp-1">{item.descripcion}</p>
              </div>
            </Link>
          ))}
          <Link to="/encargos"
            className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-medium text-emerald-600 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors mt-2">
            Ver todos los encargos
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      )}
    </div>
  );
};

const ValoracionGlobal = ({ comentarios }) => {
  const [expandido, setExpandido] = useState(false);
  const comentariosConPuntuacion = comentarios.filter(c => c.puntuacion > 0);
  const promedio = comentariosConPuntuacion.length > 0
    ? (comentariosConPuntuacion.reduce((sum, c) => sum + c.puntuacion, 0) / comentariosConPuntuacion.length)
    : 0;
  const totalValoraciones = comentariosConPuntuacion.length;
  if (totalValoraciones === 0) return null;
  const estrellasLlenas = Math.floor(promedio);
  const tieneMedia = promedio % 1 >= 0.5;

  return (
    <div className="bg-theme-card md:rounded-2xl md:border md:border-black/10 dark:border-white/15 md:shadow-sm p-3 md:p-5">
      <button onClick={() => setExpandido(!expandido)} className="w-full flex items-center justify-between group">
        <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z" />
          </svg>
          Valoración del proyecto
        </h3>
        <svg className={`w-4 h-4 text-text-muted transition-transform duration-200 ${expandido ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${expandido ? 'max-h-[500px] opacity-100 mt-2 md:mt-3' : 'max-h-0 opacity-0'}`}>
        <div className="flex items-center gap-3 mb-2 md:mb-3">
          <span className="text-4xl font-extrabold text-text-primary">{promedio.toFixed(1)}</span>
          <div>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map(i => (
                <svg key={i} className={`w-5 h-5 ${i <= estrellasLlenas ? 'text-amber-400' : i === estrellasLlenas + 1 && tieneMedia ? 'text-amber-300' : 'text-text-muted'}`} fill="currentColor" viewBox="0 0 24 24">
                  <path d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z" />
                </svg>
              ))}
            </div>
            <p className="text-xs text-text-muted mt-0.5">Basado en {totalValoraciones} {totalValoraciones === 1 ? 'valoración' : 'valoraciones'}</p>
          </div>
        </div>
        <div className="space-y-1 md:space-y-1.5">
          {[5, 4, 3, 2, 1].map(estrella => {
            const count = comentariosConPuntuacion.filter(c => c.puntuacion === estrella).length;
            const porcentaje = totalValoraciones > 0 ? (count / totalValoraciones) * 100 : 0;
            return (
              <div key={estrella} className="flex items-center gap-2 text-xs">
                <span className="w-3 text-text-secondary font-medium">{estrella}</span>
                <svg className="w-3 h-3 text-text-muted" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z" />
                </svg>
                <div className="flex-1 h-1.5 bg-theme-hover rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full transition-all duration-500" style={{ width: `${porcentaje}%` }} />
                </div>
                <span className="w-6 text-right text-text-muted">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
      {!expandido && (
        <div className="flex items-center gap-2 mt-1 md:mt-2">
          <span className="text-2xl font-bold text-text-primary">{promedio.toFixed(1)}</span>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map(i => (
              <svg key={i} className={`w-4 h-4 ${i <= estrellasLlenas ? 'text-amber-400' : i === estrellasLlenas + 1 && tieneMedia ? 'text-amber-300' : 'text-text-muted'}`} fill="currentColor" viewBox="0 0 24 24">
                <path d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z" />
              </svg>
            ))}
          </div>
          <span className="text-xs text-text-muted">({totalValoraciones})</span>
        </div>
      )}
    </div>
  );
};

const ProductosSidebar = ({ productos }) => {
  if (!productos || productos.length === 0) return null;
  return (
    <div className="bg-theme-card rounded-2xl border border-black/10 dark:border-white/15 shadow-sm p-5">
      <h3 className="text-sm font-bold text-text-primary mb-3 flex items-center gap-2">
        <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        Productos utilizados
        <span className="ml-auto text-[10px] text-text-muted bg-theme-page px-2 py-0.5 rounded-full border border-black/10 dark:border-white/15">
          {productos.length}
        </span>
      </h3>
      <div className="max-h-[252px] overflow-y-auto pr-1 space-y-0.5 custom-scrollbar">
        {productos.map((prod) => (
          <Link key={prod.id} to={`/productos/${prod.id}`}
            className="group flex items-center gap-3 py-1 px-2 rounded-xl hover:bg-theme-page transition-all">
            <span className="w-2 h-2 rounded-full bg-emerald-400 group-hover:bg-emerald-600 transition-colors flex-shrink-0" />
            <span className="flex-1 text-sm text-text-secondary group-hover:text-emerald-700 truncate">{prod.nombre}</span>
            <span className="text-[11px] text-text-muted font-medium px-2 py-0.5 bg-theme-page border border-black/10 dark:border-white/15 rounded flex-shrink-0">
              S/. {parseFloat(prod.precio).toFixed(2)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

const MobileTabs = ({ trabajoId, contentType, emitirToast, sugerenciasUnicas, cargandoSugerencias }) => {
  const [tabActiva, setTabActiva] = useState('similares');
  const [cantidadComentarios, setCantidadComentarios] = useState(0);
  const [cargandoCount, setCargandoCount] = useState(true);

  useEffect(() => {
    let activo = true;
    api.get('/api/comentarios/', { params: { ct: contentType, obj: trabajoId, page_size: 1 } })
      .then(res => {
        if (!activo) return;
        const count = res.data?.count ?? (Array.isArray(res.data) ? res.data.length : (res.data.results || []).length);
        setCantidadComentarios(count);
      })
      .catch(() => { if (activo) setCantidadComentarios(0); })
      .finally(() => { if (activo) setCargandoCount(false); });
    return () => { activo = false; };
  }, [trabajoId, contentType]);

  return (
    <div className="space-y-4">
      <div className="inline-flex w-full" role="group">
        <button type="button" onClick={() => setTabActiva('similares')}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-all duration-200 border border-black/10 dark:border-white/15
            ${tabActiva === 'similares' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-theme-card text-text-secondary hover:bg-theme-page'}`}
          style={{ borderRadius: '0.5rem 0 0 0.5rem' }}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Similares
        </button>
        <button type="button" onClick={() => setTabActiva('comentarios')}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-all duration-200 border border-black/10 dark:border-white/15
            ${tabActiva === 'comentarios' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-theme-card text-text-secondary hover:bg-theme-page'}`}
          style={{ borderRadius: '0 0.5rem 0.5rem 0', marginLeft: '-1px' }}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          Comentarios
          {!cargandoCount && cantidadComentarios > 0 && (
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold text-white bg-red-400 rounded-full">
              {cantidadComentarios > 99 ? '99+' : cantidadComentarios}
            </span>
          )}
          {!cargandoCount && cantidadComentarios === 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold text-text-muted bg-theme-hover rounded-full">0</span>
          )}
        </button>
      </div>
      {tabActiva === 'similares' ? (
        <div>
          {cargandoSugerencias && sugerenciasUnicas.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-sm text-text-muted">
              <svg className="animate-spin mr-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
              </svg>
              Cargando sugerencias...
            </div>
          ) : sugerenciasUnicas.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {sugerenciasUnicas.map(item => <TrabajoCard key={item.id} trabajo={item} compact />)}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-text-muted">No hay proyectos similares disponibles</p>
              <Link to="/encargos" className="inline-flex items-center gap-1 mt-2 text-sm font-medium text-emerald-600 hover:text-emerald-700">
                Ver todos los encargos
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          )}
        </div>
      ) : (
        <ComentariosSection objectId={trabajoId} contentType={contentType} emitirToast={emitirToast} />
      )}
    </div>
  );
};

const EncargoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trabajo, setTrabajo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [relacionadosAPI, setRelacionadosAPI] = useState([]);
  const [sugerenciasFallback, setSugerenciasFallback] = useState([]);
  const [cargandoSugerencias, setCargandoSugerencias] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [descExpandida, setDescExpandida] = useState(false);

  const emitirToast = useCallback((tipo, msg) => {
    setToasts(prev => [...prev, { id: Date.now(), tipo, msg }]);
  }, []);

  const cerrarToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    if (!trabajo?.fotos?.length || trabajo.fotos.length <= 1) return;
    const interval = setInterval(() => {
      setIsImageLoading(true);
      setActiveIndex(prev => prev === trabajo.fotos.length - 1 ? 0 : prev + 1);
    }, 10000);
    return () => clearInterval(interval);
  }, [trabajo]);

  useEffect(() => {
    let activo = true;
    window.scrollTo(0, 0);
    getTrabajo(id)
      .then(res => { if (!activo) return; setTrabajo(res.data); return getTrabajosRelacionados(id); })
      .then(r => { if (!activo || !r) return; setRelacionadosAPI(r.data || []); })
      .catch((err) => { console.error(err); emitirToast('danger', 'Error al conectar con el servidor.'); })
      .finally(() => { if (activo) setLoading(false); });
    return () => { activo = false; };
  }, [id, emitirToast]);

  useEffect(() => {
    if (!id) return;
    let activo = true;
    api.get('/api/comentarios/', { params: { ct: 21, obj: id } })
      .then(res => { if (!activo) return; const data = Array.isArray(res.data) ? res.data : res.data.results || []; setComentarios(data); })
      .catch(() => { });
    return () => { activo = false; };
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let activo = true;
    getTrabajos()
      .then(res => { if (!activo) return; const todos = (res.data || []).filter(t => String(t.id) !== String(id)); const mezclados = [...todos].sort(() => Math.random() - 0.5); setSugerenciasFallback(mezclados.slice(0, 6)); })
      .catch(() => { })
      .finally(() => { if (activo) setCargandoSugerencias(false); });
    return () => { activo = false; };
  }, [id]);

  const handleImageLoad = useCallback(() => setIsImageLoading(false), []);

  const navigateImage = useCallback((direction) => {
    if (!trabajo?.fotos?.length) return;
    setIsImageLoading(true);
    setActiveIndex((prevIdx) => {
      if (direction === 'prev') return prevIdx === 0 ? trabajo.fotos.length - 1 : prevIdx - 1;
      return prevIdx === trabajo.fotos.length - 1 ? 0 : prevIdx + 1;
    });
  }, [trabajo]);

  const openModal = useCallback(() => setIsModalOpen(true), []);
  const closeModal = useCallback(() => setIsModalOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') navigateImage('prev');
      if (e.key === 'ArrowRight') navigateImage('next');
    };
    if (isModalOpen) { window.addEventListener('keydown', handleKeyDown); return () => window.removeEventListener('keydown', handleKeyDown); }
  }, [isModalOpen, navigateImage, closeModal]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-theme-page via-theme-card to-theme-hover/50 flex items-center justify-center pb-16 md:pb-0">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 md:w-16 md:h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
          <p className="text-text-secondary font-medium text-sm">Cargando trabajo...</p>
        </div>
      </div>
    );
  }

  if (!trabajo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-theme-page via-theme-card to-theme-hover/50 flex items-center justify-center pb-16 md:pb-0 px-4">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 md:w-20 md:h-20 mx-auto rounded-full bg-theme-hover flex items-center justify-center">
            <svg className="w-8 h-8 md:w-10 md:h-10 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-base md:text-lg font-semibold text-text-primary">Trabajo no encontrado</h3>
        </div>
      </div>
    );
  }

  const fotoActual = trabajo.fotos?.[activeIndex]?.imagen_url;
  const totalFotos = trabajo.fotos?.length || 0;
  const tieneProductos = trabajo.productos_usados && trabajo.productos_usados.length > 0;
  const idsAPI = new Set(relacionadosAPI.map(r => r.id));
  const sugerenciasUnicas = [...relacionadosAPI, ...sugerenciasFallback.filter(s => !idsAPI.has(s.id))].slice(0, 6);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-theme-page via-theme-card to-theme-hover/50 flex flex-col pb-16 md:pb-0">

      <ToastContainer toasts={toasts} onClose={cerrarToast} />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-emerald-100/40 dark:from-emerald-500/10 to-teal-50/20 dark:to-teal-400/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-amber-50/30 dark:from-amber-500/10 to-orange-100/20 dark:to-orange-400/5 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      {/* ═══ MÓVIL LAYOUT (sin cambios) ═══ */}
      <div className="md:hidden relative w-full flex-1">
        <div className="sticky top-0 z-30 bg-theme-card/80 backdrop-blur-md border-b border-black/10 dark:border-white/15 px-4 py-2.5 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="flex items-center justify-center w-8 h-8 rounded-full bg-theme-hover text-text-secondary active:bg-theme-hover transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-sm font-medium text-text-primary truncate flex-1">{trabajo.titulo}</span>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50/30 px-2 py-0.5 rounded-full uppercase tracking-wider">Encargo</span>
        </div>

        <div className="relative w-full aspect-[4/3] bg-theme-card overflow-hidden">
          {isImageLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-theme-hover z-10">
              <div className="w-8 h-8 rounded-full border-3 border-emerald-100 border-t-emerald-500 animate-spin" />
            </div>
          )}
          {fotoActual && (
            <img key={activeIndex} src={fotoActual} alt={trabajo.titulo}
              className={`w-full h-full object-cover transition-opacity duration-300 ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
              onLoad={handleImageLoad} onClick={openModal} />
          )}
          {totalFotos > 1 && (
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-white text-[11px] font-semibold">
              {activeIndex + 1}/{totalFotos}
            </div>
          )}
          {totalFotos > 1 && (
            <>
              <button onClick={() => navigateImage('prev')} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-theme-card/90 shadow-md flex items-center justify-center text-text-primary active:bg-emerald-600 active:text-white transition-all z-10">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button onClick={() => navigateImage('next')} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-theme-card/90 shadow-md flex items-center justify-center text-text-primary active:bg-emerald-600 active:text-white transition-all z-10">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </button>
            </>
          )}
          {totalFotos > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {trabajo.fotos.map((_, idx) => (
                <button key={idx} onClick={() => { setIsImageLoading(true); setActiveIndex(idx); }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeIndex ? 'w-5 bg-emerald-400' : 'w-1.5 bg-theme-card/60'}`} />
              ))}
            </div>
          )}
        </div>

        {totalFotos > 1 && (
          <div className="sticky bottom-16 z-20 -mx-4 px-4 py-3 bg-theme-card/80 backdrop-blur-md border-t border-black/10 dark:border-white/15">
            {trabajo.fotos.map((f, i) => (
              <button key={i} onClick={() => { if (i !== activeIndex) { setIsImageLoading(true); setActiveIndex(i); } }}
                className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${activeIndex === i ? 'border-emerald-500 ring-2 ring-emerald-100' : 'border-transparent opacity-60'}`}>
                <img src={f.imagen_url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="px-4 py-5 space-y-5">
          <div>
            <h1 className="text-xl font-extrabold text-text-primary tracking-tight leading-snug mb-2">{trabajo.titulo}</h1>
            <div className="relative">
              <p className={`text-sm text-text-secondary leading-relaxed whitespace-pre-line overflow-hidden transition-all duration-300 ${descExpandida ? 'max-h-[6000px]' : 'max-h-[96px]'}`}>
                {trabajo.descripcion}
              </p>
              {!descExpandida && trabajo.descripcion && trabajo.descripcion.length > 200 && (
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-theme-card to-transparent pointer-events-none" />)}
              {trabajo.descripcion && trabajo.descripcion.length > 200 && (
                <button onClick={() => setDescExpandida(!descExpandida)}
                  className="mt-2 text-sm font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors">
                  {descExpandida ? (
                    <>Ver menos <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" /></svg></>
                  ) : (
                    <>Ver más <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg></>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="sticky bottom-16 z-20 -mx-4 px-4 py-3 bg-theme-card/80 backdrop-blur-md border-t border-border-light">
            <a href={trabajo.whatsapp_link} target="_blank" rel="noopener noreferrer"
              className="group relative w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold text-sm shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all duration-200 overflow-hidden">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.006c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
              </svg>
              <span>Cotizar por WhatsApp</span>
            </a>
            <p className="text-center text-[10px] text-text-muted mt-2">Respuesta en menos de 24h</p>
          </div>

          {comentarios.filter(c => c.puntuacion > 0).length > 0 && <ValoracionGlobal comentarios={comentarios} />}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5 p-3 bg-theme-card rounded-xl border border-black/10 dark:border-white/15">

              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div>
                <span className="block text-[10px] text-text-muted font-medium uppercase">Entrega</span>
                <span className="block text-xs font-bold text-text-primary">A convenir</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 p-3 bg-theme-card rounded-xl border border-black/10 dark:border-white/15">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
              </div>
              <div>
                <span className="block text-[10px] text-text-muted font-medium uppercase">Calidad</span>
                <span className="block text-xs font-bold text-text-primary">100% Artesanal</span>
              </div>
            </div>
          </div>

          {tieneProductos && (
            <div className="bg-theme-page/70 rounded-xl border border-black/10 dark:border-white/15 overflow-hidden">
              <div className="px-3 py-2 flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span className="text-sm font-bold text-text-primary">Productos utilizados</span>
                <span className="ml-auto text-[10px] text-text-muted bg-theme-card px-2 py-0.5 rounded-full border border-black/10 dark:border-white/15">{trabajo.productos_usados.length}</span>
              </div>
              <div className="px-3 pb-2 space-y-1 max-h-[180px] overflow-y-auto custom-scrollbar">
                {trabajo.productos_usados.map((prod) => (
                  <Link key={prod.id} to={`/productos/${prod.id}`}
                    className="flex items-center gap-2 text-sm text-text-secondary active:text-emerald-700 transition-colors py-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                    <span className="flex-1 truncate">{prod.nombre}</span>
                    <span className="text-[11px] text-text-muted font-medium px-2 py-0.5 bg-theme-card border border-black/10 dark:border-white/15 rounded flex-shrink-0">
                      S/. {parseFloat(prod.precio).toFixed(2)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <MobileTabs trabajoId={trabajo.id} contentType={21} emitirToast={emitirToast}
            sugerenciasUnicas={sugerenciasUnicas} cargandoSugerencias={cargandoSugerencias} />
        </div>
      </div>

      {/* ═══ DESKTOP LAYOUT ═══ */}
      {/* ↓ CAMBIO 1: px-2 lg:px-4 → px-4 lg:px-8 para reducir espacios laterales */}
      <div className="hidden md:block relative max-w-screen-2xl mx-auto px-4 lg:px-8 py-6 w-full flex-1">
        <div className="grid lg:grid-cols-12 gap-4 lg:gap-6 items-start">

          {/* COLUMNA IZQUIERDA: 8 cols */}
          <div className="lg:col-span-8 space-y-4">

            <div className="flex gap-3">
              {totalFotos > 1 && (
                <div className="flex-shrink-0 w-[124px] space-y-1 overflow-y-auto custom-scrollbar" style={{ maxHeight: '524px' }}>
                  {trabajo.fotos.map((f, i) => (
                    <button key={i} onClick={() => { if (i !== activeIndex) { setIsImageLoading(true); setActiveIndex(i); } }}
                      className={`w-[120px] h-[120px] rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 block ${activeIndex === i ? 'border-emerald-500 shadow-md ring-2 ring-emerald-100' : 'border-transparent opacity-50 hover:opacity-100'}`}>
                      <img src={f.imagen_url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="flex-1 relative aspect-[16/10] bg-theme-card rounded-2xl overflow-hidden shadow-lg border border-black/10 dark:border-white/15 group">
                {isImageLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-theme-hover z-10">
                    <div className="w-10 h-10 rounded-full border-4 border-emerald-100 border-t-emerald-500 animate-spin" />
                  </div>
                )}
                {fotoActual && (
                  <img key={activeIndex} src={fotoActual} alt={`${trabajo.titulo} - Vista ${activeIndex + 1}`}
                    className={`w-full h-full object-cover cursor-zoom-in transition-all duration-500 hover:scale-[1.02] ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
                    onLoad={handleImageLoad} onClick={openModal} />
                )}
                {totalFotos > 1 && (
                  <>
                    <button onClick={() => navigateImage('prev')} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-theme-card/90 shadow-md flex items-center justify-center text-text-primary hover:bg-emerald-600 hover:text-white transition-all opacity-0 group-hover:opacity-100 z-10">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <button onClick={() => navigateImage('next')} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-theme-card/90 shadow-md flex items-center justify-center text-text-primary hover:bg-emerald-600 hover:text-white transition-all opacity-0 group-hover:opacity-100 z-10">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                    </button>
                  </>
                )}
                {totalFotos > 1 && (
                  <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm text-white text-xs font-semibold">
                    {activeIndex + 1} / {totalFotos}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-8 h-px bg-emerald-400" />
                  <span className="text-xs font-bold text-emerald-600 tracking-widest uppercase">Detalle del encargo</span>
                </div>
                <h1 className="text-3xl lg:text-4xl font-extrabold text-text-primary tracking-tight">{trabajo.titulo}</h1>
              </div>

              <div className="relative">
                <div className={`text-text-secondary leading-relaxed text-base whitespace-pre-line overflow-y-auto pr-2 custom-scrollbar transition-all duration-300 ${descExpandida ? 'max-h-[600px]' : 'max-h-[168px]'}`}>
                  {trabajo.descripcion}
                </div>
                {!descExpandida && trabajo.descripcion && trabajo.descripcion.length > 200 && (
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-theme-card to-transparent pointer-events-none" />)}
                {trabajo.descripcion && trabajo.descripcion.length > 200 && (
                  <button onClick={() => setDescExpandida(!descExpandida)}
                    className="mt-2 text-sm font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors">
                    {descExpandida ? (
                      <>Ver menos <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" /></svg></>
                    ) : (
                      <>Ver más <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg></>
                    )}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex items-center gap-3 p-4 bg-theme-card rounded-xl border border-black/10 dark:border-white/15 shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <div>
                    <span className="block text-[11px] text-text-muted font-medium">Entrega</span>
                    <span className="block text-sm font-bold text-text-primary">A convenir</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-theme-card rounded-xl border border-black/10 dark:border-white/15 shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                  </div>
                  <div>
                    <span className="block text-[11px] text-text-muted font-medium">Calidad</span>
                    <span className="block text-sm font-bold text-text-primary">100% Artesanal</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-theme-card rounded-xl border border-black/10 dark:border-white/15 shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" /></svg>
                  </div>
                  <div>
                    <span className="block text-[11px] text-text-muted font-medium">Consultas</span>
                    <span className="block text-sm font-bold text-text-primary">WhatsApp</span>
                  </div>
                </div>
              </div>

              {/* ↓ CAMBIO 2: agregado md:hidden para ocultar este botón en desktop */}
              <div className="pt-2 md:hidden">
                <a href={trabajo.whatsapp_link} target="_blank" rel="noopener noreferrer"
                  className="group relative w-full md:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold text-base shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 overflow-hidden">
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-theme-card/15 to-transparent" />
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.006c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
                  </svg>
                  <span>Cotizar por WhatsApp</span>
                </a>
                <p className="text-sm text-text-muted mt-2">Respuesta garantizada en menos de 24 horas</p>
              </div>
            </div>

            <div className="pt-4">
              <ComentariosSection objectId={trabajo.id} contentType={21} emitirToast={emitirToast} />
            </div>
          </div>

          {/* COLUMNA DERECHA: Sidebar 4 cols */}
          <div className="lg:col-span-4 space-y-4">
            <div className="sticky top-24 space-y-4">
              <ValoracionGlobal comentarios={comentarios} />
              <ProductosSidebar productos={trabajo.productos_usados} />
              <a href={trabajo.whatsapp_link} target="_blank" rel="noopener noreferrer"
                className="group relative w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold text-sm shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-theme-card/15 to-transparent" />
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.006c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
                </svg>
                <span>Cotizar por WhatsApp</span>
              </a>
              <p className="text-center text-xs text-text-muted -mt-2">Respuesta en menos de 24h</p>
              <SugerenciasSection sugerenciasUnicas={sugerenciasUnicas} cargandoSugerencias={cargandoSugerencias} tieneProductos={tieneProductos} />
            </div>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 animate-fade-in" onClick={closeModal}>
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md" />
          <div className="relative w-full h-full flex items-center justify-center p-4">
            <button onClick={closeModal} className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-theme-card/10 hover:bg-theme-card/20 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-105">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            {totalFotos > 1 && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-theme-card/10 backdrop-blur-sm text-white text-xs font-semibold">
                {activeIndex + 1} / {totalFotos}
              </div>
            )}
            <div className="relative max-w-5xl max-h-[85vh] w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
              <img key={activeIndex} src={fotoActual} alt={trabajo.titulo} className="max-w-full max-h-full object-contain rounded-xl shadow-2xl animate-carousel-slide" />
            </div>
            {totalFotos > 1 && (
              <>
                <button onClick={(e) => { e.stopPropagation(); navigateImage('prev'); }} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-theme-card/10 hover:bg-theme-card/20 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-105">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button onClick={(e) => { e.stopPropagation(); navigateImage('next'); }} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-theme-card/10 hover:bg-theme-card/20 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-105">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes carouselSlide { from { opacity: 0.6; transform: scale(0.99); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in { animation: fadeIn 0.25s ease both; }
        .animate-carousel-slide { animation: carouselSlide 0.3s ease-out both; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #d1d5db; border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #9ca3af; }
      `}</style>
    </div>
  );
};

export default EncargoDetalle;