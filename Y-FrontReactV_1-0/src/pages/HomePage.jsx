import { useState, useEffect } from 'react';
import { getProductos } from '../services/api';
import HeroSlider from '../components/home/HeroSlider';
import BenefitsBar from '../components/home/BenefitsBar';
import PromoBanners from '../components/home/PromoBanners';
import QuickCategories from '../components/home/QuickCategories';
import FlashSale from '../components/home/FlashSale';
import ProductSection from '../components/home/ProductSection';
import CTASection from '../components/home/CTASection';

const HomePage = () => {
  const [ofertas, setOfertas] = useState([]);
  const [novedades, setNovedades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [ofertasRes, novedadesRes] = await Promise.all([
          getProductos({ ordering: 'precio', page_size: 8 }),
          getProductos({ ordering: '-id', page_size: 8 }),
        ]);
        setOfertas(ofertasRes?.data?.results ?? []);
        setNovedades(novedadesRes?.data?.results ?? []);
      } catch (err) {
        console.error('Error cargando home:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className="flex-1 flex flex-col pb-16 md:pb-0">
      {/* Announcement Bar */}
      <div className="bg-theme-card text-white text-xs text-center py-2 px-4 font-medium tracking-wide">
        🎒 ¡Temporada escolar 2026! Envío gratis en pedidos mayores a{' '}
        <span className="text-red-400 font-bold">S/.89</span> en Lima Metropolitana
      </div>

      <HeroSlider />
      <BenefitsBar />
      <PromoBanners />
      <QuickCategories />

      {/* Flash Sale + Ofertas */}
      <section className="max-w-7xl mx-auto w-full px-4 pb-2">
        <FlashSale />
      </section>
      <ProductSection
        title="Ofertas del día"
        subtitle="Los mejores precios del catálogo"
        linkTo="/productos?ordering=precio"
        productos={ofertas}
        loading={loading}
      />

      <ProductSection
        title="Nuevos ingresos"
        subtitle="Lo último en llegar al bazar"
        linkTo="/productos?ordering=-id"
        productos={novedades}
        loading={loading}
      />

      <CTASection />
    </div>
  );
};

export default HomePage;