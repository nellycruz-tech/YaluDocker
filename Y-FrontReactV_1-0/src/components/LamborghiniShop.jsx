import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/useCart';

export default function LamborghiniShop({ isOpen, onClose }) {
  const { items, eliminarItem, actualizarCantidad, subtotal, cartCount, limpiarCarrito } = useCart();
  const navigate = useNavigate();

  // Cerrar con Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  // Bloquear scroll del body cuando estÃ¡ abierto
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const irAlCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-theme-card/50 dark:bg-theme-card/70 z-40 transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <div
        id="cartDrawer"
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={`fixed top-0 right-0 h-screen w-full max-w-sm z-50 flex flex-col
          bg-theme-card dark:bg-gray-800 shadow-2xl
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border dark:border-gray-700">
          <h3 className="text-lg font-semibold text-text-primary dark:text-white flex items-center gap-2">
            <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 4h1.5L9 16m0 0h8m-8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-8.5-3h9.25L19 7H7.312" />
            </svg>
            Mi carrito
            {cartCount > 0 && (
              <span className="bg-red-100 text-accent dark:bg-red-900/30 dark:text-red-400 text-xs font-bold px-2 py-0.5 rounded-full">
                {cartCount}
              </span>
            )}
          </h3>
          <button
            onClick={onClose}
            type="button"
            aria-label="Cerrar carrito"
            className="text-text-muted hover:text-text-primary dark:hover:text-white bg-transparent hover:bg-theme-hover dark:hover:bg-gray-700 rounded-lg p-1.5 transition-colors"
          >
            <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18 17.94 6M18 18 6.06 6" />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto py-4 px-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center py-16">
              <div className="w-20 h-20 rounded-full border-2 border-dashed border-border dark:border-gray-700 flex items-center justify-center text-text-muted dark:text-text-secondary">
                <svg className="w-10 h-10" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M5 4h1.5L9 16m0 0h8m-8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-8.5-3h9.25L19 7H7.312" />
                </svg>
              </div>
              <p className="text-base font-semibold text-text-primary dark:text-white">Tu carrito estÃ¡ vacÃ­o</p>
              <p className="text-sm text-text-secondary dark:text-text-muted">Agrega productos para comenzar</p>
              <button
                onClick={onClose}
                className="mt-2 px-5 py-2 rounded-lg border border-red-600 text-accent text-sm font-semibold hover:bg-red-600 hover:text-white transition-colors"
              >
                Seguir comprando
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-3 items-start">
                {/* Imagen */}
                <a href={`/productos/${item.id}`} className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-theme-hover dark:bg-gray-700 border border-border dark:border-gray-600">
                  <img
                    src={item.imagen || '/placeholder.png'}
                    alt={item.nombre}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = '/placeholder.png'; }}
                  />
                </a>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <a
                    href={`/productos/${item.id}`}
                    className="text-sm font-semibold text-text-primary dark:text-white hover:underline line-clamp-2 leading-tight"
                  >
                    {item.nombre}
                  </a>

                  <div className="flex items-center justify-between mt-2">
                    {/* Selector cantidad */}
                    <div className="flex items-center border border-border dark:border-gray-600 rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() => {
                          if (item.cantidad <= 1) eliminarItem(item.id);
                          else actualizarCantidad(item.id, item.cantidad - 1);
                        }}
                        className="flex items-center justify-center w-7 h-7 bg-theme-hover dark:bg-gray-700 hover:bg-theme-hover dark:hover:bg-gray-600 text-text-secondary dark:text-text-muted transition-colors"
                        aria-label="Disminuir cantidad"
                      >
                        <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 18 2">
                          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 1h16" />
                        </svg>
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-text-primary dark:text-white border-x border-border dark:border-gray-600 h-7 flex items-center justify-center">
                        {item.cantidad}
                      </span>
                      <button
                        type="button"
                        onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                        className="flex items-center justify-center w-7 h-7 bg-theme-hover dark:bg-gray-700 hover:bg-theme-hover dark:hover:bg-gray-600 text-text-secondary dark:text-text-muted transition-colors"
                        aria-label="Aumentar cantidad"
                      >
                        <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 18 18">
                          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 1v16M1 9h16" />
                        </svg>
                      </button>
                    </div>

                    {/* Precio */}
                    <p className="text-sm font-bold text-text-primary dark:text-white">
                      S/. {(item.precio * item.cantidad).toFixed(2)}
                    </p>
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() => eliminarItem(item.id)}
                      className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                    >
                      <svg className="w-3.5 h-3.5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                      </svg>
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer con totales y botones */}
        {items.length > 0 && (
          <div className="border-t border-border dark:border-gray-700 px-4 py-4 space-y-3 bg-theme-card dark:bg-gray-800">
            {/* Totales */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm text-text-secondary dark:text-text-muted">
                <span>Subtotal ({cartCount} {cartCount === 1 ? 'producto' : 'productos'})</span>
                <span>S/. {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-border dark:border-gray-700 pt-2">
                <span className="text-base font-bold text-text-primary dark:text-white">Total</span>
                <span className="text-xl font-extrabold text-accent dark:text-red-400">S/. {subtotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Botones */}
            <button
              type="button"
              onClick={irAlCheckout}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 shadow-md shadow-red-200 dark:shadow-none"
            >
              Proceder al pago
              <svg className="w-4 h-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl border border-border dark:border-gray-600 text-text-primary dark:text-text-muted font-semibold text-sm hover:bg-theme-page dark:hover:bg-gray-700 transition-colors"
            >
              Seguir comprando
            </button>
            <button
              type="button"
              onClick={limpiarCarrito}
              className="w-full text-xs text-text-muted hover:text-red-500 dark:hover:text-red-400 transition-colors py-1"
            >
              Vaciar carrito
            </button>
          </div>
        )}
      </div>
    </>
  );
}


