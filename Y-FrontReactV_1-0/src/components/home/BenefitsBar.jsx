import { BENEFITS } from '../../data/homeData';

const BenefitsBar = () => (
  <section className="bg-theme-card border-b border-border-light shadow-sm">
    <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-2 md:grid-cols-4 gap-4">
      {BENEFITS.map((b, i) => (
        <div key={i} className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-accent-light text-lg flex items-center justify-center flex-shrink-0 group-hover:bg-red-600 transition-all">
            {b.emoji}
          </div>
          <div>
            <p className="text-xs font-bold text-text-primary">{b.label}</p>
            <p className="text-xs text-text-muted">{b.sub}</p>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default BenefitsBar;