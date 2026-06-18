import { Link } from 'react-router-dom';
import { QUICK_CATEGORIES } from '../../data/homeData';

const QuickCategories = () => (
  <section className="max-w-7xl mx-auto w-full px-4 pb-4">
    <div className="flex items-center gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
      <Link
        to="/productos"
        className="flex-shrink-0 bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-red-700 transition-colors"
      >
        → Todos
      </Link>
      {QUICK_CATEGORIES.map(cat => (
        <Link
          key={cat.slug}
          to={`/productos?categoria=${cat.slug}`}
          className="flex-shrink-0 bg-theme-card border border-border text-text-primary text-xs font-semibold px-4 py-2 rounded-full hover:border-red-400 hover:text-accent transition-all whitespace-nowrap shadow-sm"
        >
          {cat.emoji} {cat.label}
        </Link>
      ))}
    </div>
  </section>
);

export default QuickCategories;