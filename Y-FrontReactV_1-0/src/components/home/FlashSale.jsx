import { Link } from 'react-router-dom';
import useCountdown from '../../hooks/useCountdown';

const FlashSale = () => {
  const { h, m, s } = useCountdown(5);
  const pad = n => String(n).padStart(2, '0');

  return (
    <div className="bg-gradient-to-r from-gray-900 to-red-950 rounded-2xl px-5 py-4 mb-5 flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl">⚡</span>
        <div>
          <p className="text-white font-black text-base">Oferta Relámpago</p>
          <p className="text-white/60 text-xs">Precios más bajos del catálogo</p>
        </div>
      </div>
      <div className="sm:ml-auto flex items-center gap-2">
        <span className="text-white/60 text-xs font-medium">Termina en:</span>
        {[{ v: pad(h), l: 'h' }, { v: pad(m), l: 'm' }, { v: pad(s), l: 's' }].map((t, i) => (
          <div key={i} className="flex items-center gap-1">
            <div className="bg-theme-card/10 border border-white/20 rounded-lg px-2.5 py-1.5 min-w-[36px] text-center">
              <span className="text-white font-black text-sm font-mono">{t.v}</span>
            </div>
            <span className="text-white/40 text-xs font-bold">{t.l}</span>
          </div>
        ))}
      </div>
      <Link
        to="/productos?ordering=precio"
        className="sm:ml-4 inline-flex items-center gap-1.5 bg-red-600 hover:bg-accent-light0 text-white text-xs font-bold px-4 py-2 rounded-full transition-colors whitespace-nowrap"
      >
        Ver todo →
      </Link>
    </div>
  );
};

export default FlashSale;