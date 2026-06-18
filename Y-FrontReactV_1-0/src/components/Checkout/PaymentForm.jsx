// PaymentForm.jsx
import { useState, useRef, useCallback } from 'react';
import { useCulqi } from '../../hooks/useCulqi';
import { useCart } from '../../context/useCart';
import { procesarPagoCulqi, crearPedido } from '../../services/api';
import { auth } from '../../config/firebase';

const PaymentForm = ({ total, items = [] }) => {
  const { limpiarCarrito } = useCart();
  const pedidoCodigoRef = useRef(null);

  const [procesando, setProcesando] = useState(false);
  const [error, setError]           = useState(null);
  const [exito, setExito]           = useState(false);

  const handleToken = useCallback(async (token) => {
    setProcesando(true);
    setError(null);
    try {
      if (!pedidoCodigoRef.current) throw new Error('Sin orden activa.');
      await procesarPagoCulqi(token, pedidoCodigoRef.current);
      setExito(true);
      limpiarCarrito();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al procesar el pago.');
    } finally {
      setProcesando(false);
    }
  }, [limpiarCarrito]);

  useCulqi(handleToken);

  const abrirCulqi = async () => {
    setProcesando(true);
    setError(null);
    try {
      const uid = auth.currentUser?.uid;
      const res = await crearPedido({
        uid,
        items: items.map(i => ({ producto_id: i.id, cantidad: i.cantidad })),
        metodo_entrega: 'courier',
        tipo_comprobante: 'boleta',
      });
      pedidoCodigoRef.current = res.data?.codigo;
      if (!pedidoCodigoRef.current) throw new Error('Sin código de pedido.');

      const culqi = window.Culqi;
      culqi.publicKey = import.meta.env.VITE_CULQI_PUBLIC_KEY;
      culqi.settings({ title: 'Bazar Yalú', currency: 'PEN', amount: Math.round(total * 100) });
      culqi.options({
        lang: 'es',
        modal: true,
        paymentMethods: { tarjeta: true, yape: true, billetera: false, bancaMovil: false, agente: false, cuotealo: false },
      });
      culqi.open();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar la orden.');
    } finally {
      setProcesando(false);
    }
  };

  if (exito) return (
    <div className="text-center py-6 bg-green-50 dark:bg-gray-800/50 rounded-xl border border-green-200">
      <p className="text-green-600 font-bold text-xl">✅ ¡Pago exitoso!</p>
      <p className="text-sm text-text-secondary mt-1">Tu pedido ha sido registrado.</p>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p className="text-accent text-sm text-center bg-accent-light border border-red-200 rounded-xl px-3 py-2.5">
          {error}
        </p>
      )}
      <button
        onClick={abrirCulqi}
        disabled={procesando}
        className={`w-full py-3.5 rounded-xl font-bold text-sm transition-colors ${
          procesando ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-red-600 text-white hover:bg-red-700'
        }`}
      >
        {procesando ? 'Preparando...' : `Pagar S/ ${total.toFixed(2)}`}
      </button>
    </div>
  );
};

export default PaymentForm;