import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { HERO_SLIDES } from '../../data/homeData';

const HeroSlider = () => {
  const [idx, setIdx] = useState(0);
  const timer = useRef(null);

  const go = (i) => {
    clearInterval(timer.current);
    setIdx((i + HERO_SLIDES.length) % HERO_SLIDES.length);
    timer.current = setInterval(() => setIdx(x => (x + 1) % HERO_SLIDES.length), 5000);
  };

  useEffect(() => {
    timer.current = setInterval(() => setIdx(i => (i + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(timer.current);
  }, []);

  const s = HERO_SLIDES[idx];

  return (
    <section className="relative overflow-hidden">
      <div className={`bg-gradient-to-br ${s.bg} transition-all duration-700`}>
        <div className="max-w-7xl mx-auto px-4 py-10 md:py-16 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1 text-white">
            <span className="inline-flex items-center gap-1.5 bg-theme-card/20 border border-white/30 text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
              {s.badge}
            </span>
            <h1 className="text-3xl md:text-5xl font-black leading-tight mb-3">{s.title}</h1>
            <p className="text-white/80 text-sm md:text-base max-w-md mb-6">{s.subtitle}</p>
            <div className="flex items-center gap-3 flex-wrap">
              <Link
                to={s.ctaLink}
                className="inline-flex items-center gap-2 bg-theme-card text-accent font-bold text-sm px-6 py-3 rounded-full hover:bg-accent-light transition-all shadow-lg hover:-translate-y-0.5"
              >
                {s.cta} →
              </Link>
              <span className="bg-theme-card/15 border border-white/25 text-white text-xs font-semibold px-3 py-2 rounded-full">
                ✨ {s.tag}
              </span>
            </div>
          </div>
          <div className="hidden md:flex items-center justify-center flex-shrink-0">
            <div className="relative w-48 h-48 lg:w-64 lg:h-64 rounded-3xl bg-theme-card/10 border border-white/20 flex items-center justify-center">
              <span className="text-8xl lg:text-9xl" style={{ filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.3))' }}>
                {s.emoji}
              </span>
              <div className="absolute -top-3 -right-3 bg-theme-card text-accent text-xs font-black px-3 py-1.5 rounded-full shadow-lg">
                {s.tag}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            className={`rounded-full transition-all ${i === idx ? 'w-6 h-2 bg-theme-card' : 'w-2 h-2 bg-theme-card/40 hover:bg-theme-card/70'}`}
          />
        ))}
      </div>

      {/* Arrows */}
      <button onClick={() => go(idx - 1)} className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-all">
        ←
      </button>
      <button onClick={() => go(idx + 1)} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-all">
        →
      </button>
    </section>
  );
};

export default HeroSlider;