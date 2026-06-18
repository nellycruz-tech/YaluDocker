import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <section className="flex items-start justify-center bg-theme-card py-16 md:items-center md:py-24 lg:min-h-[600px]">
      <div className="mx-auto w-full max-w-4xl px-4 md:px-8">
        <div className="flex w-full max-w-3xl flex-col gap-8 md:gap-12">
          <div className="flex flex-col gap-4 md:gap-6">
            <div className="flex flex-col gap-3 md:gap-4">
              <div>
                <span className="size-max flex items-center whitespace-nowrap ring-1 ring-inset bg-theme-page text-text-primary ring-gray-200 shadow-xs gap-1.5 py-1 px-2.5 text-sm font-medium rounded-lg">
                  404 error
                </span>
              </div>
              <h1 className="text-4xl font-semibold text-text-primary md:text-6xl">Page not found</h1>
            </div>
            <p className="text-lg text-text-secondary md:text-xl">Sorry, the page you are looking for doesn't exist.</p>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button 
              onClick={() => navigate(-1)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-border rounded-lg font-semibold hover:bg-theme-page"
            >
              Go back
            </button>
            <button 
              onClick={() => navigate('/Index')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
            >
              Go home
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NotFound;