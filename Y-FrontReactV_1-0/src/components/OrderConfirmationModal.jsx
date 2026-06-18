import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function OrderConfirmationModal({ isOpen, onClose, orderCode }) {
  const navigate = useNavigate()

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-theme-card rounded-2xl shadow-2xl w-full max-w-md p-8 relative animate-[fadeUp_0.3s_ease-out]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-muted hover:text-text-secondary text-xl font-bold"
        >
          ×
        </button>

        <div className="flex flex-col items-center text-center gap-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ backgroundColor: '#e6394620' }}>
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24"
              style={{ color: '#e63946' }}>
              <path stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round"
                d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-text-primary">¡Pedido confirmado!</h2>

          <p className="text-text-secondary text-sm leading-relaxed">
            Tu pedido{' '}
            <span className="font-semibold text-text-primary">#{orderCode}</span>{' '}
            será procesado en las próximas 24 horas hábiles. Te notificaremos cuando esté en camino.
          </p>

          <div className="w-full h-px bg-theme-hover my-2" />

          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <button
              onClick={() => { onClose(); navigate('/mis-pedidos') }}
              className="flex-1 py-2.5 px-4 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90"
              style={{ backgroundColor: '#e63946' }}
            >
              Ver mis pedidos
            </button>
            <button
              onClick={() => { onClose(); navigate('/productos') }}
              className="flex-1 py-2.5 px-4 rounded-xl border border-border text-text-primary font-semibold text-sm hover:bg-theme-page transition-all"
            >
              Seguir comprando
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}