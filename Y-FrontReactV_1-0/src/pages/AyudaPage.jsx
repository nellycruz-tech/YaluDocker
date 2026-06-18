// AyudaPage.jsx
export default function AyudaPage() {
  const faqs = [
    {
      q: '¿Cómo hago un pedido?',
      a: 'Selecciona tus productos, agrégalos al carrito y sigue el proceso de checkout.',
      icon: <CartIcon />,
    },
    {
      q: '¿Cuánto demora el envío?',
      a: 'El envío por courier demora entre 2 a 5 días hábiles a nivel nacional.',
      icon: <TruckIcon />,
    },
    {
      q: '¿Puedo recoger en tienda?',
      a: 'Sí, ofrecemos recojo en nuestra tienda en Trujillo sin costo adicional.',
      icon: <StoreIcon />,
    },
    {
      q: '¿Qué métodos de pago aceptan?',
      a: 'Aceptamos Yape, transferencia bancaria y tarjetas Visa/Mastercard vía Culqi.',
      icon: <CreditCardIcon />,
    },
    {
      q: '¿Cómo hago un encargo?',
      a: 'Escríbenos al WhatsApp +51 981 555 864 y te ayudamos con tu pedido especial.',
      icon: <WhatsAppIcon />,
    },
  ];

  const leftCol = faqs.filter((_, idx) => idx % 2 === 0);
  const rightCol = faqs.filter((_, idx) => idx % 2 !== 0);

  return (
    <section className="bg-theme-card dark:bg-theme-card w-full min-h-screen">
      <div className="py-8 px-4 mx-auto max-w-screen-xl sm:py-16 lg:px-6">
        <h2 className="mb-8 text-4xl tracking-tight font-extrabold text-text-primary dark:text-white">
          Centro de Ayuda
        </h2>
        <div className="grid pt-8 text-left border-t border-border md:gap-16 dark:border-gray-700 md:grid-cols-2">
          <div>
            {leftCol.map(({ q, a, icon }) => (
              <div key={q} className="mb-10">
                <h3 className="flex items-center mb-4 text-lg font-medium text-text-primary dark:text-white">
                  {icon}
                  {q}
                </h3>
                <p className="text-text-secondary dark:text-text-muted leading-relaxed text-sm">{a}</p>
              </div>
            ))}
          </div>
          <div>
            {rightCol.map(({ q, a, icon }) => (
              <div key={q} className="mb-10">
                <h3 className="flex items-center mb-4 text-lg font-medium text-text-primary dark:text-white">
                  {icon}
                  {q}
                </h3>
                <p className="text-text-secondary dark:text-text-muted leading-relaxed text-sm">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Iconos SVG para AyudaPage
function CartIcon() {
  return (
    <svg className="flex-shrink-0 mr-2 w-5 h-5 text-text-secondary dark:text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M17 13l1.5 6M9 21h6M12 18v3" />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg className="flex-shrink-0 mr-2 w-5 h-5 text-text-secondary dark:text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17h2" />
    </svg>
  );
}

function StoreIcon() {
  return (
    <svg className="flex-shrink-0 mr-2 w-5 h-5 text-text-secondary dark:text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  );
}

function CreditCardIcon() {
  return (
    <svg className="flex-shrink-0 mr-2 w-5 h-5 text-text-secondary dark:text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg className="flex-shrink-0 mr-2 w-5 h-5 text-text-secondary dark:text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  );
}