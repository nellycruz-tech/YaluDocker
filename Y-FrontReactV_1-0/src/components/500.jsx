import { useNavigate } from 'react-router-dom';

const Error500 = () => {
  const navigate = useNavigate();

  return (
    <section className="flex items-start justify-center bg-theme-card py-16 md:items-center md:py-24 lg:min-h-[600px]">
      <div className="mx-auto w-full max-w-4xl px-4 md:px-8">
        <div className="flex w-full max-w-3xl flex-col gap-8 md:gap-12">
          <div className="flex flex-col gap-4 md:gap-6">
            <h1 className="text-6xl font-bold text-text-primary">500</h1>
            <h2 className="text-2xl mt-4">Error interno del servidor</h2>
            <p className="text-lg text-text-secondary md:text-xl">Ups, algo salió mal de nuestro lado. Estamos trabajando en ello.</p>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-border rounded-lg font-semibold hover:bg-theme-page"
            >
              Recargar página
            </button>
            <button
              onClick={() => navigate('/Index')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
            >
              Ir al inicio
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Error500;