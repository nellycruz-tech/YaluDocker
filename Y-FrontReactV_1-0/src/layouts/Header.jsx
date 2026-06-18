import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PropTypes from 'prop-types';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { HeaderRegionSelector } from '../components/HeaderRegionSelector';
import { obtenerOSetearInvitado } from '../utils/guestManager';
import { t } from '../utils/i18n';
import { buscarProductos } from '../services/api';
import { buscarConFallback } from '../utils/smartSearch';
import logoImg from '../assets/logo.jpg';

// ─── Iconos ───────────────────────────────────────────────────────────────────
const Icon = React.memo(({ name, size = 16, className = '' }) => {
  const icons = {
    'map-pin': (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>),
    user: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>),
    'shopping-cart': (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>),
    'book-open': (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /></svg>),
    search: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>),
    home: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>),
    portfolio: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>),
    settings: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83 2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>),
    'log-out': (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>),
    'log-in': (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>),
    clock: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>),
    trash: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>),
    x: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>),
    refresh: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>),
  };
  return icons[name] || null;
});

// ─── Overlay de búsqueda MÓVIL ────────────────────────────────────────────────
const MobileSearchOverlay = ({ onClose, onSearch, initialTerm = '' }) => {
  const [term, setTerm] = useState(initialTerm);
  const [history, setHistory] = useState(getHistory);
  const [populares, setPopulares] = useState([]);
  const [sugerencias, setSugerencias] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [terminoAlternativo, setTerminoAlternativo] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    buscarProductos('sugerencias_populares/', 0)
      .then(res => setPopulares(res.data?.results ?? res.data ?? []))
      .catch(() => { });
  }, []);

  useEffect(() => {
    const delay = setTimeout(async () => {
      if (term.trim().length < 2) {
        setSugerencias([]);
        setTerminoAlternativo('');
        return;
      }
      try {
        setBuscando(true);
        setTerminoAlternativo('');
        const { resultados, terminoUsado } = await buscarConFallback(term, 6);
        setSugerencias(resultados);
        if (terminoUsado && terminoUsado.toLowerCase() !== term.trim().toLowerCase()) {
          setTerminoAlternativo(terminoUsado);
        }
      } catch (err) {
        console.error('Error buscando sugerencias:', err);
        setSugerencias([]);
      } finally {
        setBuscando(false);
      }
    }, 300);
    return () => clearTimeout(delay);
  }, [term]);

  const ejecutarBusqueda = (valor) => {
    const v = (valor ?? term).trim();
    if (!v) return;
    saveHistory(v);
    setHistory(getHistory());
    onSearch?.(v);
    navigate(`/productos?search=${encodeURIComponent(v)}`);
    onClose();
  };

  const handleLimpiarHistorial = () => { clearHistory(); setHistory([]); };
  const handleRemoveItem = (e, item) => {
    e.stopPropagation();
    removeHistoryItem(item);
    setHistory(getHistory());
  };

  const mostrarSugerencias = term.trim().length >= 2;

  return (
    <div className="fixed inset-0 z-[100] bg-theme-card flex flex-col">

      {/* Barra superior */}
      <div className="flex items-center gap-2 px-3 py-3 border-b border-border-light">
        <button onClick={onClose} className="flex-shrink-0 p-1.5 rounded-full text-text-secondary hover:bg-theme-hover transition-colors">
          <Icon name="x" size={18} />
        </button>
        <form onSubmit={(e) => { e.preventDefault(); ejecutarBusqueda(); }} className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            value={term}
            onChange={(e) => { setTerm(e.target.value); setTerminoAlternativo(''); }}
            placeholder="Buscar productos..."
            className="w-full rounded-full border border-border bg-theme-page py-2 pl-4 pr-10 text-sm focus:border-red-400 focus:outline-none focus:bg-theme-card transition-colors"
          />
          {term.length > 0 && (
            <button type="button" onClick={() => { setTerm(''); setTerminoAlternativo(''); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary">
              <Icon name="x" size={14} />
            </button>
          )}
        </form>
        {term.trim().length > 0 && (
          <button onClick={() => ejecutarBusqueda()}
            className="flex-shrink-0 bg-red-600 text-white text-xs font-semibold px-3 py-2 rounded-full hover:bg-red-700 transition-colors">
            Buscar
          </button>
        )}
      </div>

      {/* Contenido scrollable */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">

        {/* SUGERENCIAS EN TIEMPO REAL */}
        {mostrarSugerencias && (
          <div>
            {buscando ? (
              <div className="flex items-center gap-2 text-sm text-text-muted py-4">
                <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" strokeOpacity="0.3" />
                  <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                </svg>
                Buscando...
              </div>
            ) : sugerencias.length > 0 ? (
              <ul className="space-y-1">
                {terminoAlternativo && (
                  <li className="px-2 py-1.5 mb-1 bg-amber-50 border border-amber-100 rounded-xl">
                    <p className="text-xs text-amber-700">
                      No encontramos "{term}", mostrando resultados para{' '}
                      <strong className="font-semibold">"{terminoAlternativo}"</strong>
                    </p>
                  </li>
                )}
                {sugerencias.map((prod) => (
                  <li key={prod.id}>
                    <button
                      onClick={() => ejecutarBusqueda(prod.nombre)}
                      className="w-full flex items-center gap-3 py-2.5 px-2 rounded-xl hover:bg-theme-page text-left transition-colors"
                    >
                      <div className="w-10 h-10 flex-shrink-0 rounded-lg overflow-hidden border border-border-light bg-theme-page">
                        <img src={prod.imagen || '/placeholder.png'} alt={prod.nombre} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-text-primary truncate">{prod.nombre}</p>
                        <p className="text-xs font-semibold text-accent">S/. {parseFloat(prod.precio).toFixed(2)}</p>
                      </div>
                      <Icon name="search" size={13} className="text-text-muted flex-shrink-0" />
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    onClick={() => ejecutarBusqueda()}
                    className="w-full text-center text-xs text-accent font-medium py-2 hover:underline"
                  >
                    Ver todos los resultados para "{term}"
                  </button>
                </li>
              </ul>
            ) : (
              <p className="text-sm text-text-muted py-4 text-center">
                No encontramos productos para "{term}"
              </p>
            )}
          </div>
        )}

        {/* HISTORIAL + POPULARES */}
        {!mostrarSugerencias && (
          <>
            {history.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-sm font-bold text-text-primary">Historial de búsqueda</h3>
                  <button onClick={handleLimpiarHistorial} className="text-text-muted hover:text-text-secondary transition-colors" title="Limpiar historial">
                    <Icon name="trash" size={15} />
                  </button>
                </div>
                <ul className="space-y-1">
                  {history.map((item) => (
                    <li key={item}>
                      <button
                        onClick={() => { setTerm(item); ejecutarBusqueda(item); }}
                        className="w-full flex items-center gap-3 py-2 px-2 rounded-xl hover:bg-theme-page text-left transition-colors group"
                      >
                        <Icon name="clock" size={15} className="text-text-muted flex-shrink-0" />
                        <span className="flex-1 text-sm text-text-primary truncate">{item}</span>
                        <button onClick={(e) => handleRemoveItem(e, item)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-text-secondary p-0.5">
                          <Icon name="x" size={12} />
                        </button>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {populares.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-sm font-bold text-text-primary">Ver más</h3>
                  <Icon name="refresh" size={15} className="text-text-muted" />
                </div>
                <div className="flex flex-wrap gap-2">
                  {populares.slice(0, 12).map((item, idx) => {
                    const label = item.termino || item.nombre || item;
                    return (
                      <button key={item.id || idx} onClick={() => ejecutarBusqueda(label)}
                        className="px-3 py-1.5 rounded-full border border-border bg-theme-page text-xs text-text-primary hover:border-red-300 hover:bg-accent-light hover:text-accent transition-colors">
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {history.length === 0 && populares.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Icon name="search" size={32} className="text-text-muted mb-3" />
                <p className="text-sm text-text-muted">Escribe algo para comenzar a buscar</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// ─── Botón de tema ───────────────────────────────────────────────────────────
const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(() => {
    // Detectar tema del sistema
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    // Escuchar cambios en el tema del sistema
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => {
      if (!localStorage.getItem('theme')) {
        setIsDark(e.matches);
      }
    };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  return (
    <button
      onClick={toggleTheme}
      className="flex flex-col items-center p-1 text-text-primary hover:text-accent transition-colors"
      aria-label="Cambiar tema"
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
    >
      {isDark ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
      <span className="text-[10px] text-text-secondary">
        {isDark ? 'Claro' : 'Oscuro'}
      </span>
    </button>
  );
};

// ─── Historial en localStorage ────────────────────────────────────────────────
const HISTORY_KEY = 'yalu_search_history';
const MAX_HISTORY = 8;

const getHistory = () => {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); }
  catch { return []; }
};
const saveHistory = (term) => {
  const prev = getHistory().filter(t => t !== term);
  localStorage.setItem(HISTORY_KEY, JSON.stringify([term, ...prev].slice(0, MAX_HISTORY)));
};
const clearHistory = () => localStorage.removeItem(HISTORY_KEY);
const removeHistoryItem = (term) => {
  const next = getHistory().filter(t => t !== term);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
};

// ─── Componente principal HeaderFlowbite ──────────────────────────────────────
const HeaderFlowbite = ({ user = null, cartCount = 0, onLogout, openAuthModal, onOpenCart }) => {
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('search') || '');
  const [currentLang, setCurrentLang] = useState('es');
  const [sugerencias, setSugerencias] = useState([]);
  const [populares, setPopulares] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [terminoAlternativoDesktop, setTerminoAlternativoDesktop] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const navigate = useNavigate();
  const profileMenuRef = useRef(null);
  const searchRef = useRef(null);
  const initialized = useRef(false);

  const sincronizarIdiomaHeader = useCallback(() => {
    const sesion = obtenerOSetearInvitado();
    setCurrentLang(sesion?.idioma || 'es');
  }, []);

  useEffect(() => {
    if (!initialized.current) { sincronizarIdiomaHeader(); initialized.current = true; }
    window.addEventListener('yalu_session_updated', sincronizarIdiomaHeader);
    return () => window.removeEventListener('yalu_session_updated', sincronizarIdiomaHeader);
  }, [sincronizarIdiomaHeader]);

  useEffect(() => {
    const handler = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target))
        setShowProfileMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target))
        setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const abrirCarrito = (e) => { e.preventDefault(); onOpenCart?.(); };

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      saveHistory(trimmed);
      setShowSuggestions(false);
      navigate(`/productos?search=${encodeURIComponent(trimmed)}`);
    }
  };

  useEffect(() => {
    if (searchTerm.trim().length === 0) {
      buscarProductos('sugerencias_populares/', 0)
        .then(res => setPopulares(res.data?.results ?? res.data ?? []))
        .catch(() => { });
    }
  }, [searchTerm]);

  useEffect(() => {
    const delay = setTimeout(async () => {
      if (searchTerm.trim().length < 2) {
        setSugerencias([]);
        setTerminoAlternativoDesktop('');
        return;
      }
      try {
        setBuscando(true);
        setTerminoAlternativoDesktop('');
        const { resultados, terminoUsado } = await buscarConFallback(searchTerm, 9);
        setSugerencias(resultados);
        setShowSuggestions(true);
        if (terminoUsado && terminoUsado.toLowerCase() !== searchTerm.trim().toLowerCase()) {
          setTerminoAlternativoDesktop(terminoUsado);
        }
      } catch (err) { console.error(err); }
      finally { setBuscando(false); }
    }, 800);
    return () => clearTimeout(delay);
  }, [searchTerm]);

  const sugerenciasFiltradas = searchTerm.trim().length < 2 ? [] : sugerencias;

  const handleLoginClick = (e) => { e.preventDefault(); setShowProfileMenu(false); openAuthModal?.('login'); };
  const handleRegisterClick = (e) => { e.preventDefault(); setShowProfileMenu(false); openAuthModal?.('register'); };

  return (
    <>
      {mobileSearchOpen && (
        <MobileSearchOverlay
          onClose={() => setMobileSearchOpen(false)}
          initialTerm={searchTerm}
        />
      )}

      <header className="sticky top-0 z-50 w-full bg-theme-card shadow-sm">

        {/* FILA SUPERIOR DESKTOP */}
        <div className="w-full border-b border-border-light hidden md:block">
          <div className="mx-auto px-4 md:px-6 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-text-secondary">
              <div className="flex items-center gap-5">
                <div className="flex items-center gap-2 border-r border-border pr-4 font-medium">
                  <Icon name="map-pin" size={15} className="text-text-secondary" />
                  <span>{t('header.envios', currentLang)}</span>
                </div>
                <nav className="hidden md:flex items-center gap-5 font-semibold">
                  <Link to="/index" className="flex items-center gap-1.5 hover:text-accent transition-colors"><Icon name="home" size={15} />Inicio</Link>
                  <Link to="/productos" className="flex items-center gap-1.5 hover:text-accent transition-colors"><Icon name="book-open" size={15} />Catálogo</Link>
                  <Link to="/encargos" className="flex items-center gap-1.5 hover:text-accent transition-colors"><Icon name="portfolio" size={15} />Encargos</Link>
                </nav>
              </div>
              <div className="flex items-center gap-3 font-medium">
                {user && (
                  <span className="flex items-center gap-1.5">
                    <Icon name="user" size={15} className="text-text-secondary" />
                    {t('header.hola', currentLang)}, <strong className="ml-0.5 font-bold text-text-primary">{user.displayName || user.nombres || 'Usuario'}</strong>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* CUERPO DEL HEADER */}
        <div className="w-full">
          <div className="mx-auto px-4 md:px-6 py-3">
            <div className="flex items-center justify-between gap-6">

              {/* Logo */}
              <div className="flex items-center gap-3 flex-shrink-0">
                <Link to="/index" className="flex items-center gap-2">
                  <img src={logoImg} alt="Yalú" className="h-9 w-9 md:h-11 md:w-11 rounded-xl object-cover" />
                  <div>
                    <h1 className="text-base md:text-xl font-bold leading-tight text-text-primary">Librería Bazar Yalú</h1>
                    <p className="text-[9px] md:text-[10px] uppercase text-text-muted tracking-wider hidden sm:block">
                      {t('header.bazarFav', currentLang)}
                    </p>
                  </div>
                </Link>
              </div>

              {/* Móvil: "Entregar a..." */}
              <div className="flex md:hidden items-center gap-1 text-xs text-text-secondary font-medium ml-auto">
                <Icon name="map-pin" size={13} className="text-text-muted" />
                <span className="truncate max-w-[140px]">{t('header.envios', currentLang)}</span>
              </div>

              {/* BUSCADOR DESKTOP */}
              <div className="md:flex-1 w-full hidden md:block" ref={searchRef}>
                <form onSubmit={handleSearch} className="relative w-full">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted">
                    <Icon name="search" size={17} />
                  </span>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setTerminoAlternativoDesktop(''); }}
                    onFocus={() => {
                      if (populares.length > 0 || sugerenciasFiltradas.length > 0)
                        setShowSuggestions(true);
                    }}
                    placeholder={t('header.placeholderBuscar', currentLang)}
                    className="w-full rounded-full border border-border py-2.5 pl-10 pr-24 text-sm focus:border-red-600 focus:outline-none"
                  />
                  <button type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-red-600 px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-red-700">
                    {t('header.btnBuscar', currentLang)}
                  </button>

                  {/* Desplegable sugerencias Desktop */}
                  {showSuggestions && (
                    <div className="absolute left-0 top-full z-[60] mt-2 max-h-[80vh] w-full overflow-y-auto rounded-2xl border border-border-light bg-theme-card shadow-2xl">
                      {buscando ? (
                        <div className="flex justify-center p-10">
                          <span className="text-sm text-text-secondary">Buscando...</span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-[200px_1fr] divide-x divide-border">
                          <div className="bg-theme-page/50 p-4">
                            <h3 className="mb-3 px-2 text-xs font-bold uppercase text-text-muted">
                              {searchTerm.trim().length > 0 ? 'Resultados:' : 'Lo más buscado:'}
                            </h3>
                            {(searchTerm.trim().length > 0 ? sugerenciasFiltradas : populares).length > 0 ? (
                              <ul className="space-y-2">
                                {(searchTerm.trim().length > 0 ? sugerenciasFiltradas : populares).map((item) => (
                                  <li key={item.id || item.termino || item}>
                                    <button type="button"
                                      onClick={() => {
                                        const v = item.termino || item.nombre || item;
                                        setSearchTerm(v);
                                        setShowSuggestions(false);
                                        navigate(`/productos?search=${encodeURIComponent(v)}`);
                                      }}
                                      className="block w-full truncate rounded px-2 py-1 text-left text-xs font-medium text-text-primary hover:bg-theme-card hover:text-accent">
                                      🔥 {item.termino || item.nombre || item}
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <div className="px-2 text-xs italic text-text-muted">Sin tendencias...</div>
                            )}
                          </div>
                          <div className="flex flex-col max-h-[420px] overflow-y-auto p-4">
                            {terminoAlternativoDesktop && (
                              <p className="text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">
                                No encontramos "<strong>{searchTerm}</strong>", mostrando resultados para "<strong>{terminoAlternativoDesktop}</strong>"
                              </p>
                            )}
                            <div className="grid grid-cols-3 gap-2">
                              {sugerenciasFiltradas.length > 0 ? (
                                sugerenciasFiltradas.map((prod) => (
                                  <Link key={prod.id} to={`/productos/${prod.id}`}
                                    onClick={() => setShowSuggestions(false)}
                                    className="group flex items-center gap-4 rounded-lg border border-border-light p-3 hover:bg-theme-page">
                                    <div className="h-16 w-16 flex-shrink-0">
                                      <img src={prod.imagen || '/placeholder.png'} alt={prod.nombre}
                                        className="h-full w-full rounded-lg border border-border-light object-cover" />
                                    </div>
                                    <div className="flex min-w-0 flex-col justify-center">
                                      <h5 className="truncate text-sm font-semibold text-text-primary group-hover:text-accent">{prod.nombre}</h5>
                                      <p className="mt-0.5 text-sm font-bold text-accent">S/. {parseFloat(prod.precio).toFixed(2)}</p>
                                    </div>
                                  </Link>
                                ))
                              ) : (
                                <p className="col-span-full p-10 text-center text-text-muted">
                                  {searchTerm.trim().length === 0 ? 'Escribe algo para ver resultados.' : 'No encontramos productos.'}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </form>
              </div>

              {/* ACCIONES DERECHAS DESKTOP */}
              <div className="hidden md:flex items-center gap-4 flex-shrink-0">
                <ErrorBoundary><HeaderRegionSelector /></ErrorBoundary>
                {/* 👇 BOTÓN DE TEMA AÑADIDO AQUÍ */}
                <ThemeToggle />
                <div className="relative" ref={profileMenuRef}>
                  <button onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex flex-col items-center p-1 text-text-primary hover:text-accent transition-colors">
                    <Icon name="user" size={20} />
                    <span className="text-[10px] text-text-secondary">Perfil</span>
                  </button>
                  {showProfileMenu && (
                    <div className="absolute right-0 z-50 mt-2 w-48 rounded-xl border border-border-light bg-theme-card py-2 shadow-xl">
                      {user ? (
                        <>
                          <div className="border-b border-border-light px-4 py-2">
                            <p className="text-[10px] font-bold uppercase text-text-muted">Cuenta</p>
                            <p className="truncate text-xs font-semibold text-text-primary">{user.displayName || user.email}</p>
                          </div>
                          <Link to="/configuracion" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-text-primary hover:bg-theme-page hover:text-accent"><Icon name="settings" size={14} /> Configuración</Link>
                          <Link to="/mis-pedidos" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-text-primary hover:bg-theme-page hover:text-accent"><Icon name="user" size={14} /> Mis pedidos</Link>
                          <button onClick={() => { setShowProfileMenu(false); onLogout?.(); }} className="mt-1 flex w-full items-center gap-2 border-t border-border-light px-4 py-2 text-left text-sm text-accent hover:bg-accent-light"><Icon name="log-out" size={14} /> Cerrar Sesión</button>
                        </>
                      ) : (
                        <>
                          <button onClick={handleLoginClick} className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-text-primary hover:bg-theme-page hover:text-accent"><Icon name="log-in" size={14} /> {t('header.iniciarSesion', currentLang)}</button>
                          <button onClick={handleRegisterClick} className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-text-primary hover:bg-theme-page hover:text-accent"><Icon name="user" size={14} /> {t('header.registrarse', currentLang)}</button>
                        </>
                      )}
                    </div>
                  )}
                </div>
                <button onClick={abrirCarrito} className="relative flex flex-col items-center p-1 text-text-primary hover:text-accent transition-colors">
                  <Icon name="shopping-cart" size={20} />
                  <span className="text-[10px] text-text-secondary">Carrito</span>
                  {cartCount > 0 && (
                    <span className="absolute right-0 top-0 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white shadow-sm">
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* MÓVIL: buscador → abre overlay */}
            <div className="w-full mt-1 block md:hidden">
              <button type="button" onClick={() => setMobileSearchOpen(true)}
                className="w-full flex items-center gap-2 rounded-full border border-border bg-theme-page py-2 pl-4 pr-4 text-sm text-text-muted text-left">
                <Icon name="search" size={15} className="text-text-muted flex-shrink-0" />
                <span className="truncate">{searchTerm || t('header.placeholderBuscar', currentLang)}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MÓVIL: BOTTOM NAV - El botón de tema NO está aquí, solo en desktop */}
      <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-theme-card border-t border-border md:hidden flex items-center justify-around px-2 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <Link to="/index" className="flex flex-col items-center justify-center text-text-secondary hover:text-accent w-14">
          <Icon name="home" size={20} /><span className="text-[10px] mt-1 font-semibold">Inicio</span>
        </Link>
        <Link to="/productos" className="flex flex-col items-center justify-center text-text-secondary hover:text-accent w-14">
          <Icon name="book-open" size={20} /><span className="text-[10px] mt-1 font-semibold">Catálogo</span>
        </Link>
        <Link to="/encargos" className="flex flex-col items-center justify-center text-text-secondary hover:text-accent w-14">
          <Icon name="portfolio" size={20} /><span className="text-[10px] mt-1 font-semibold">Encargos</span>
        </Link>
        <button onClick={abrirCarrito} className="relative flex flex-col items-center justify-center text-text-secondary hover:text-accent w-14">
          <Icon name="shopping-cart" size={20} /><span className="text-[10px] mt-1 font-semibold">Cesta</span>
          {cartCount > 0 && (
            <span className="absolute top-1 right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white shadow-sm">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </button>
        <Link to="/configuracion" className="flex flex-col items-center justify-center text-text-secondary hover:text-accent w-14">
          <Icon name="user" size={20} /><span className="text-[10px] mt-1 font-semibold">Mi Cuenta</span>
        </Link>
      </div>
    </>
  );
};

HeaderFlowbite.propTypes = {
  user: PropTypes.shape({ displayName: PropTypes.string, email: PropTypes.string, nombres: PropTypes.string, id: PropTypes.string }),
  cartCount: PropTypes.number,
  onLogout: PropTypes.func,
  openAuthModal: PropTypes.func,
  onOpenCart: PropTypes.func,
};

export default HeaderFlowbite;