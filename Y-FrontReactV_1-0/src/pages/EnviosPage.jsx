// EnviosPage.jsx
export default function EnviosPage() {
  const secciones = [
    {
      title: 'Envío por Courier',
      desc: 'Realizamos envíos a todo el Perú a través de servicios de courier. El costo de envío es de S/. 10.00 y el tiempo de entrega es de 2 a 5 días hábiles dependiendo de tu ubicación.',
      icon: <CourierIcon />,
    },
    {
      title: 'Recojo en Tienda',
      desc: 'Puedes recoger tu pedido en nuestra tienda en Trujillo sin costo adicional. Una vez confirmado tu pedido, te avisamos cuando esté listo para recoger.',
      icon: <StorePickupIcon />,
    },
    {
      title: '¿Cuándo se procesa mi pedido?',
      desc: 'Los pedidos se procesan en un plazo de 24 horas hábiles después de confirmado el pago. Recibirás una notificación con el código de seguimiento una vez despachado.',
      icon: <ProcessingIcon />,
    },
    {
      title: 'Delivery Propio',
      desc: 'Contamos con delivery propio. Consulta disponibilidad y costos escribiéndonos directamente al canal de atención.',
      hasContact: true,
      icon: <DeliveryIcon />,
    },
    {
      title: 'Responsabilidad',
      desc: 'Yalú no se responsabiliza por demoras ocasionadas por causas externas como huelgas, desastres naturales o errores en la dirección proporcionada por el cliente.',
      icon: <WarningIcon />,
    },
  ];

  const leftCol = secciones.filter((_, idx) => idx % 2 === 0);
  const rightCol = secciones.filter((_, idx) => idx % 2 !== 0);

  return (
    <section className="bg-theme-card dark:bg-theme-card w-full min-h-screen">
      <div className="py-8 px-4 mx-auto max-w-screen-xl sm:py-16 lg:px-6">
        <div className="mb-8">
          <h2 className="text-4xl tracking-tight font-extrabold text-text-primary dark:text-white mb-2">
            Envíos y Entregas
          </h2>
          <p className="text-sm text-text-muted dark:text-text-secondary">Última actualización: mayo 2026</p>
        </div>

        <div className="grid pt-8 text-left border-t border-border md:gap-16 dark:border-gray-700 md:grid-cols-2">
          <div>
            {leftCol.map(({ title, desc, icon, hasContact }) => (
              <div key={title} className="mb-10">
                <h3 className="flex items-center gap-2 text-lg font-bold text-text-primary dark:text-white mb-4">
                  {icon}
                  {title}
                </h3>
                <p className="text-text-secondary dark:text-text-muted leading-relaxed text-sm">
                  {desc}
                  {hasContact && (
                    <a
                      href="https://wa.me/51981555864"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block ml-1 font-medium underline text-accent dark:text-red-500 hover:no-underline"
                    >
                      WhatsApp +51 981 555 864
                    </a>
                  )}
                </p>
              </div>
            ))}
          </div>

          <div>
            {rightCol.map(({ title, desc, icon, hasContact }) => (
              <div key={title} className="mb-10">
                <h3 className="flex items-center gap-2 text-lg font-bold text-text-primary dark:text-white mb-4">
                  {icon}
                  {title}
                </h3>
                <p className="text-text-secondary dark:text-text-muted leading-relaxed text-sm">
                  {desc}
                  {hasContact && (
                    <a
                      href="https://wa.me/51981555864"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block ml-1 font-medium underline text-accent dark:text-red-500 hover:no-underline"
                    >
                      WhatsApp +51 981 555 864
                    </a>
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Iconos SVG para EnviosPage
function CourierIcon() {
  return (
    <svg className="flex-shrink-0 w-6 h-6 text-text-secondary dark:text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17h2" />
    </svg>
  );
}

function StorePickupIcon() {
  return (
    <svg className="flex-shrink-0 w-6 h-6 text-text-secondary dark:text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  );
}

function ProcessingIcon() {
  return (
    <svg className="flex-shrink-0 w-6 h-6 text-text-secondary dark:text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}

function DeliveryIcon() {
  return (
    <svg className="flex-shrink-0 w-6 h-6 text-text-secondary dark:text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg className="flex-shrink-0 w-6 h-6 text-text-secondary dark:text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}