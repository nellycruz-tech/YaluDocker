import { useState } from 'react'

const accepted = typeof window !== 'undefined' ? localStorage.getItem('yalu_cookies_accepted') : 'true'

export default function CookieBanner() {
  const [visible, setVisible] = useState(!accepted)

  const accept = () => {
    localStorage.setItem('yalu_cookies_accepted', 'true')
    setVisible(false)
  }
  const reject = () => {
    localStorage.setItem('yalu_cookies_accepted', 'false')
    setVisible(false)
  }

  if (!visible) return null
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
      <div className="max-w-5xl mx-auto bg-theme-card border border-border rounded-2xl shadow-xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1">
          <p className="text-sm text-text-secondary leading-relaxed">
            Usamos cookies propias y de terceros para mejorar tu experiencia, analizar el tráfico y personalizar contenido.
            Al continuar navegando aceptas nuestra{' '}
            <a href="#" className="underline font-medium" style={{ color: '#e63946' }}>
              Política de Cookies
            </a>.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={reject}
            className="px-4 py-2 rounded-xl border border-border text-text-secondary text-sm font-medium hover:bg-theme-page transition-all"
          >
            Rechazar
          </button>
          <button
            onClick={accept}
            className="px-4 py-2 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90"
            style={{ backgroundColor: '#e63946' }}
          >
            Aceptar todo
          </button>
        </div>
      </div>
    </div>
  )
}
