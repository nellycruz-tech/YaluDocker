import { Link } from 'react-router-dom';

const CTASection = () => (
  <section className="max-w-7xl mx-auto w-full px-4 pb-10">
    <div className="relative bg-gradient-to-br from-red-600 to-red-800 rounded-3xl overflow-hidden px-8 py-10 flex flex-col md:flex-row items-center gap-6 shadow-xl">
      <div className="absolute top-0 right-0 w-64 h-64 bg-theme-card/5 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-32 h-32 bg-theme-card/5 rounded-full translate-y-1/2 pointer-events-none" />
      <div className="relative text-center md:text-left">
        <p className="text-red-200 text-sm font-semibold mb-1">¿Ya conoces nuestros encargos?</p>
        <h3 className="text-white text-2xl md:text-3xl font-black mb-2">
          Pedidos personalizados<br />a tu medida
        </h3>
        <p className="text-white/70 text-sm max-w-sm">
          ¿Necesitas algo especial? Haz un encargo y lo conseguimos para ti. Libros, materiales, regalos y más.
        </p>
      </div>
      <div className="relative flex-shrink-0 flex gap-3 flex-wrap justify-center">
        <Link to="/encargos" className="inline-flex items-center gap-2 bg-theme-card text-accent font-black text-sm px-6 py-3 rounded-full hover:bg-accent-light transition-all shadow-lg hover:-translate-y-0.5">
          Ver encargos →
        </Link>
        <Link to="/productos" className="inline-flex items-center gap-2 bg-theme-card/15 border border-white/30 text-white font-bold text-sm px-6 py-3 rounded-full hover:bg-theme-card/25 transition-all">
          Ir al catálogo
        </Link>
      </div>
    </div>
  </section>
);

export default CTASection;