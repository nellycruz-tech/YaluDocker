import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './config/firebase';

// --- CONFIGURACIONES Y PROVISTOS ---
import { CartProvider } from './context/CartProvider';
import { ThemeProvider } from './context/ThemeContext'; // 👈 Tu nuevo proveedor de tema
import { useCart } from './context/useCart';

// --- COMPONENTES Y LAYOUTS ---
import MainLayout from './layouts/MainLayout';
import AuthModal from './components/Auth/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import NotFound from './components/404';
import Error500 from './components/500';

// --- PÁGINAS ---
import Index from './pages/HomePage.jsx';
import Productos from './pages/Productos';
import ProductoDetalle from './pages/ProductoDetalle';
import CarritoPage from './pages/CarritoPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReactivarCuentaPage from './pages/ReactivarCuentaPage';
import SettingsPage from './pages/Settings/SettingsPage';
import MisPedidosPage from './pages/MisPedidos/MisPedidosPage';
import Encargos from './pages/Encargos';
import EncargoDetalle from './pages/EncargoDetalle';
import AyudaPage from './pages/AyudaPage';
import EnviosPage from './pages/EnviosPage';
import DevolucionesPage from './pages/DevolucionesPage';
import TerminosUsoPage from './pages/TerminosUsoPage';
import PoliticaCookiesPage from './pages/PoliticaCookiesPage';
import Testing from './pages/Testing';

// ✅ COMPONENTE NUEVO: Scroll al top en cada navegación
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
};

const AppInner = () => {
  const { cartCount } = useCart(); // 💡 Ahora funciona perfecto porque CartProvider lo envuelve desde arriba
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' });

  // Escuchar el evento global para abrir el modal desde cualquier componente
  useEffect(() => {
    const handleGlobalAuthModal = (e) => {
      const targetMode = e.detail?.view || 'login';
      setAuthModal({ isOpen: true, mode: targetMode });
    };

    window.addEventListener('open_auth_modal', handleGlobalAuthModal);
    return () => window.removeEventListener('open_auth_modal', handleGlobalAuthModal);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
      if (firebaseUser) setAuthModal({ isOpen: false, mode: 'login' });
    });
    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const openAuthModal = (mode = 'login') => setAuthModal({ isOpen: true, mode });
  const closeAuthModal = () => setAuthModal({ isOpen: false, mode: 'login' });

  const handleAuthSuccess = (data) => {
    if (data?.usuario?.estado === false) {
      setAuthModal({ isOpen: false, mode: 'login' });
      navigate('/reactivar-cuenta');
    } else {
      setAuthModal({ isOpen: false, mode: 'login' });
      navigate('/');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-theme-page">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin text-accent" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
            <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
          </svg>
          <span className="text-sm text-text-muted font-medium">Cargando Yalú...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <ScrollToTop />
      <ErrorBoundary>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/reactivar-cuenta" element={<ReactivarCuentaPage />} />

          <Route element={
            <MainLayout
              user={user}
              onLogout={handleLogout}
              openAuthModal={openAuthModal}
              cartCount={cartCount}
            />
          }>
            <Route index element={<Index />} />
            <Route path="/index" element={<Index />} />
            <Route path="/productos" element={<Productos />} />
            <Route path="/productos/:id" element={<ProductoDetalle />} />
            <Route path="/carrito" element={<CarritoPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/configuracion" element={<SettingsPage />} />
            <Route path="/mis-pedidos" element={<MisPedidosPage />} />
            <Route path="/encargos" element={<Encargos />} />
            <Route path="/encargos/:id" element={<EncargoDetalle />} />
            <Route path="/ayuda" element={<AyudaPage />} />
            <Route path="/envios" element={<EnviosPage />} />
            <Route path="/devoluciones" element={<DevolucionesPage />} />
            <Route path="/terminos" element={<TerminosUsoPage />} />
            <Route path="/cookies" element={<PoliticaCookiesPage />} />
            <Route path="/testing" element={<Testing />} />
            <Route path="/500" element={<Error500 />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ErrorBoundary>

      <AuthModal
        isOpen={authModal.isOpen}
        onClose={closeAuthModal}
        initialMode={authModal.mode}
        onSuccess={handleAuthSuccess} 
        lang={localStorage.getItem('yalu_lang') || 'es'}
      />
    </>
  );
};

const App = () => (
  <BrowserRouter>
    <ThemeProvider>
      <CartProvider>
        <AppInner />
      </CartProvider>
    </ThemeProvider>
  </BrowserRouter>
);

export default App;