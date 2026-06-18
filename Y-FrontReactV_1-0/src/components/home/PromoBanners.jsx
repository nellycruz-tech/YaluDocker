import { Link } from 'react-router-dom';
import { PROMO_BANNERS } from '../../data/homeData';

const PromoBanners = () => (
  <section className="max-w-7xl mx-auto w-full px-4 py-6">
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {PROMO_BANNERS.map(p => (
        <Link
          key={p.id}
          to={p.link}
          className={`${p.color} text-white rounded-2xl p-5 flex items-center gap-4 hover:opacity-90 hover:scale-[1.02] transition-all shadow-sm group`}
        >
          <span className="text-3xl group-hover:scale-110 transition-transform">{p.emoji}</span>
          <div>
            <p className="text-xs font-bold opacity-70 uppercase tracking-widest">{p.label}</p>
            <p className="text-base font-black leading-tight">{p.title}</p>
            <p className="text-xs opacity-70 mt-0.5">{p.subtitle}</p>
          </div>
          <span className="ml-auto opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all">→</span>
        </Link>
      ))}
    </div>
  </section>
);

export default PromoBanners;