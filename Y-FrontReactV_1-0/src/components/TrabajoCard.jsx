import { Link } from 'react-router-dom';

const TrabajoCard = ({ trabajo, compact = false }) => {
  const foto = trabajo.fotos?.[0]?.imagen_url || "/default-placeholder.jpg";

  const handleCotizar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (trabajo.whatsapp_link) {
      window.open(trabajo.whatsapp_link, "_blank", "noopener,noreferrer");
    }
  };

  // ─── MODO COMPACTO (para sugerencias sidebar/carrusel) ─────────────────
  if (compact) {
    return (
      <Link
        to={`/encargos/${trabajo.id}`}
        className="group block bg-theme-card rounded-xl overflow-hidden border border-border hover:border-border hover:shadow-md transition-all duration-300"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            src={foto}
            alt={trabajo.titulo}
            loading="lazy"
          />
          {trabajo.precio_desde && (
            <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-emerald-600 text-white rounded-lg text-[10px] font-bold shadow-sm">
              S/. {parseFloat(trabajo.precio_desde).toFixed(2)}
            </span>
          )}
        </div>
        <div className="p-2.5">
          <h5 className="text-xs font-bold text-text-primary line-clamp-2 leading-snug group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
            {trabajo.titulo}
          </h5>
        </div>
      </Link>
    );
  }

  // ─── MODO NORMAL (grid principal) ──────────────────────────────────────
  return (
    <Link
      to={`/encargos/${trabajo.id}`}
      className="group block bg-theme-card rounded-xl md:rounded-2xl overflow-hidden w-full transition-all duration-300 border border-border hover:border-border hover:shadow-lg"
    >
      {/* MÓVIL: Vertical */}
      <div className="md:hidden flex flex-col">
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" src={foto} alt={trabajo.titulo} loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          {trabajo.categoria && (
            <span className="absolute top-2 left-2 px-2 py-0.5 bg-theme-card/90 backdrop-blur-sm rounded-full text-[9px] font-semibold text-text-secondary tracking-wider uppercase shadow-sm">
              {trabajo.categoria}
            </span>
          )}
          {trabajo.precio_desde && (
            <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-emerald-600 text-white rounded-lg text-[10px] font-bold shadow-sm">
              S/. {parseFloat(trabajo.precio_desde).toFixed(2)}
            </span>
          )}
        </div>
        <div className="p-3">
          <h5 className="text-sm font-bold text-text-primary leading-snug line-clamp-2 mb-1.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
            {trabajo.titulo}
          </h5>
          <p className="text-xs text-text-muted leading-relaxed line-clamp-2 mb-3">
            {trabajo.descripcion}
          </p>
          <button type="button" onClick={handleCotizar}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800/50 active:scale-95 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
            </svg>
            Cotizar
          </button>
        </div>
      </div>

      {/* DESKTOP: Horizontal */}
      <div className="hidden md:flex flex-row h-[260px]">
        <div className="relative w-[200px] h-full flex-shrink-0 overflow-hidden">
          <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" src={foto} alt={trabajo.titulo} loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-gray-50/30" />
          {trabajo.categoria && (
            <span className="absolute top-3 left-3 px-2.5 py-1 bg-theme-card/90 backdrop-blur-sm rounded-full text-[10px] font-semibold text-text-secondary tracking-wider uppercase shadow-sm">
              {trabajo.categoria}
            </span>
          )}
        </div>
        <div className="flex flex-col justify-between flex-1 p-5">
          <div>
            <h5 className="text-base font-bold text-text-primary tracking-tight leading-snug group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors duration-300 mb-2">
              {trabajo.titulo}
            </h5>
            <div className="w-full h-[2px] mb-3 rounded-full overflow-hidden">
              <div className="w-0 group-hover:w-full h-full bg-gradient-to-r from-emerald-300 via-emerald-400 to-emerald-300 transition-all duration-500 ease-out rounded-full" />
            </div>
            <p className="text-sm text-text-secondary leading-relaxed line-clamp-3">
              {trabajo.descripcion}
            </p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-3">
            {trabajo.precio_desde && (
              <div className="flex flex-col">
                <span className="text-[10px] text-text-muted uppercase tracking-wider">Desde</span>
                <span className="text-sm font-bold text-text-primary">S/. {parseFloat(trabajo.precio_desde).toFixed(2)}</span>
              </div>
            )}
            <button type="button" onClick={handleCotizar}
              className="relative ml-auto inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-text-secondary bg-theme-page rounded-xl border border-border overflow-hidden transition-all duration-300 hover:border-emerald-300 dark:hover:border-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:text-emerald-700 dark:hover:text-emerald-400 hover:shadow-md">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
              </svg>
              <span className="text-xs font-semibold tracking-wide">Cotizar</span>
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TrabajoCard;