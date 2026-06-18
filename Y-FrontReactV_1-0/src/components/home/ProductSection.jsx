import { Link } from 'react-router-dom';
import ProductCard from '../ProductCard';

const SkeletonCard = ({ delay = 0 }) => (
  <div className="bg-theme-card rounded-xl overflow-hidden border border-border-light animate-pulse" style={{ animationDelay: `${delay}ms` }}>
    <div className="aspect-square bg-theme-hover" />
    <div className="p-3 space-y-2">
      <div className="h-2.5 bg-theme-hover rounded w-1/3" />
      <div className="h-3.5 bg-theme-hover rounded w-4/5" />
      <div className="h-5 bg-theme-hover rounded w-2/5 mt-1" />
      <div className="h-8 bg-theme-hover rounded-lg mt-2" />
    </div>
  </div>
);

const ProductSection = ({ title, subtitle, linkTo, linkLabel = 'Ver todo', productos = [], loading = false }) => (
  <section className="max-w-7xl mx-auto w-full px-4 pb-8">
    <div className="flex items-center justify-between mb-5">
      <div>
        <h2 className="text-xl font-black text-text-primary">{title}</h2>
        {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} className="inline-flex items-center gap-1.5 text-accent text-sm font-bold hover:gap-2.5 transition-all">
          {linkLabel} →
        </Link>
      )}
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {loading
        ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} delay={i * 60} />)
        : productos.slice(0, 8).map(p => <ProductCard key={p.id} producto={p} />)
      }
    </div>
  </section>
);

export default ProductSection;