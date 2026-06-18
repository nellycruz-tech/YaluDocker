import { useState, useEffect } from 'react'
import api from '../services/api'

export default function TerminosUsoPage() {
  const [contenido, setContenido] = useState('')
  const [actualizado, setActualizado] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/politicas/?tipo=terminos')
      .then(res => {
        setContenido(res.data.contenido || '')
        setActualizado(res.data.actualizado || '')
      })
      .catch(() => setContenido('No se pudo cargar los términos.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2" style={{ color: '#e63946' }}>
        Términos y Condiciones de Uso
      </h1>
      {actualizado && (
        <p className="text-sm text-text-muted mb-8">
          Última actualización: {new Date(actualizado).toLocaleDateString('es-PE')}
        </p>
      )}
      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-theme-hover rounded w-3/4" />
          <div className="h-4 bg-theme-hover rounded w-full" />
          <div className="h-4 bg-theme-hover rounded w-5/6" />
        </div>
      ) : (
        <div className="prose prose-gray max-w-none">
          {contenido.split('\n').map((line, i) => (
            line.trim() === ''
              ? <br key={i} />
              : <p key={i} className="mb-2 text-text-primary leading-relaxed">{line}</p>
          ))}
        </div>
      )}
    </div>
  )
}
