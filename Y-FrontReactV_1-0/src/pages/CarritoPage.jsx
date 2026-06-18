import { Link } from 'react-router-dom';
import { useCart } from '../context/useCart';
import PaymentForm from '../components/Checkout/PaymentForm';

const CarritoPage = () => {
  const { items, eliminarItem, actualizarCantidad, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4 text-text-primary dark:text-white">Tu carrito está vacío</h2>
        <Link to="/productos" className="inline-block bg-primary-700 text-white px-8 py-3 rounded-lg hover:bg-primary-800 transition-colors">
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <section className="bg-theme-card py-8 antialiased dark:bg-theme-card md:py-16">
      <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
        <h2 className="text-xl font-semibold text-text-primary dark:text-white sm:text-2xl">Tu Carrito</h2>

        <div className="mt-6 sm:mt-8 md:gap-6 lg:flex lg:items-start xl:gap-8">
          <div className="mx-auto w-full flex-none lg:max-w-2xl xl:max-w-4xl">
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="rounded-lg border border-border bg-theme-card p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 md:p-5">
                  <div className="gap-4 md:flex md:items-center">
                    <img className="h-20 w-20 rounded-md object-cover" src={item.imagen} alt={item.nombre} />
                    <div className="mt-3 flex-1 md:mt-0">
                      <p className="text-sm font-medium text-text-primary dark:text-white line-clamp-2">{item.nombre}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <select
                          value={item.cantidad}
                          onChange={(e) => actualizarCantidad(item.id, parseInt(e.target.value))}
                          className="rounded-lg border border-border bg-theme-page p-2 text-sm focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        >
                          {[...Array(10)].map((_, i) => (
                            <option key={i + 1} value={i + 1}>{i + 1}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => eliminarItem(item.id)}
                          className="inline-flex items-center text-sm font-medium text-accent hover:underline dark:text-red-500"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 text-right md:mt-0 md:w-28">
                      <p className="text-base font-bold text-text-primary dark:text-white">
                        S/. {(item.precio * item.cantidad).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-6 w-full max-w-4xl flex-1 space-y-6 lg:mt-0 lg:w-full">
            <div className="space-y-4 rounded-lg border border-border bg-theme-card p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
              <p className="text-xl font-semibold text-text-primary dark:text-white">Resumen</p>
              <div className="border-b border-border pb-4 dark:border-gray-700">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-sm font-normal text-text-secondary dark:text-text-muted">Subtotal</dt>
                  <dd className="text-base font-bold text-text-primary dark:text-white">S/. {subtotal.toFixed(2)}</dd>
                </div>
              </div>
              <PaymentForm total={subtotal} items={items} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CarritoPage;