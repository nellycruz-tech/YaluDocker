import { useState, useEffect } from 'react';
import { getTrabajos } from '../services/api';
import TrabajoCard from '../components/TrabajoCard';

const Encargos = () => {
  const [trabajos, setTrabajos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTrabajos()
      .then(res => setTrabajos(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-theme-page via-theme-card to-theme-hover/50 flex flex-col pb-16 md:pb-0">
      {/* Elementos decorativos de fondo - más sutiles en oscuro */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-emerald-100/40 dark:from-emerald-500/10 to-teal-50/20 dark:to-teal-400/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-amber-50/30 dark:from-amber-500/10 to-orange-100/20 dark:to-orange-400/5 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.01]"
          style={{
            backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Contenedor principal */}
      <div className="relative w-full flex-1 px-4 md:px-6 xl:px-8 py-6 md:py-10">

        {/* Header — Título compacto en móvil */}
        <div className="mb-5 md:mb-8">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1.5 animate-fade-in-up min-w-0">
              {/* Badge */}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-theme-card/80 backdrop-blur-sm rounded-full border border-black/10 dark:border-white/15 shadow-sm">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] md:text-xs font-semibold text-text-secondary tracking-widest uppercase">
                  Portafolio
                </span>
              </span>

              {/* Título — mucho más pequeño en móvil */}
              <h2 className="text-lg md:text-3xl xl:text-4xl font-bold text-text-primary tracking-tight leading-tight">
                <span className="hidden md:inline">Trabajos Manuales</span>
                <span className="md:hidden">Encargos</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600 md:ml-2">
                  <span className="hidden md:inline">& Encargos Personalizados</span>
                  <span className="md:hidden"> Personalizados</span>
                </span>
              </h2>

              {/* Descripción — OCULTA en móvil, visible en desktop */}
              <p className="hidden md:block text-sm text-text-secondary max-w-2xl leading-relaxed">
                Descubre creaciones únicas hechas a mano con dedicación y maestría artesanal.
              </p>
            </div>

            {/* Contador eliminado */}
          </div>
        </div>

        {/* Grid de cards */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="rounded-2xl bg-theme-card animate-pulse border border-black/10 dark:border-white/15"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {/* Móvil: vertical skeleton */}
                <div className="block md:hidden">
                  <div className="aspect-[4/3] bg-theme-hover/50" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-theme-hover rounded-full w-3/4" />
                    <div className="h-2 bg-theme-hover rounded-full w-full" />
                    <div className="h-2 bg-theme-hover rounded-full w-2/3" />
                    <div className="h-6 bg-theme-hover rounded-lg w-1/2 mt-2" />
                  </div>
                </div>
                {/* Desktop: horizontal skeleton */}
                <div className="hidden md:flex h-[260px]">
                  <div className="w-[200px] bg-theme-hover/50" />
                  <div className="flex-1 p-5 space-y-3">
                    <div className="h-4 bg-theme-hover rounded-full w-3/4" />
                    <div className="space-y-2">
                      <div className="h-3 bg-theme-hover rounded-full w-full" />
                      <div className="h-3 bg-theme-hover rounded-full w-5/6" />
                    </div>
                    <div className="h-8 bg-theme-hover rounded-lg w-1/3 mt-auto ml-auto" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
            {trabajos.map((t, index) => (
              <div
                key={t.id}
                style={{
                  animation: `fadeInUp 0.5s ease ${index * 0.08}s both`,
                }}
              >
                <TrabajoCard trabajo={t} />
              </div>
            ))}
          </div>
        )}

        {/* Estado vacío */}
        {!loading && trabajos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
            <div className="w-16 h-16 md:w-20 md:h-20 mb-4 rounded-full bg-theme-hover flex items-center justify-center">
              <svg className="w-8 h-8 md:w-10 md:h-10 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="text-sm md:text-base font-semibold text-text-primary mb-1">No hay trabajos disponibles</h3>
            <p className="text-xs md:text-sm text-text-secondary max-w-md">
              Estamos preparando nuevas creaciones. ¡Vuelve pronto!
            </p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease both;
        }
        
        .animate-fade-in {
          animation: fadeIn 0.5s ease both;
        }
      `}</style>
    </div>
  );
};

export default Encargos;