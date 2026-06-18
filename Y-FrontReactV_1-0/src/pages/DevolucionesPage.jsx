export default function DevolucionesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2" style={{ color: '#e63946' }}>
        Política de Devoluciones
      </h1>
      <p className="text-sm text-text-muted mb-8">Última actualización: mayo 2026</p>

      <div className="space-y-6 text-text-secondary text-sm leading-relaxed">
        <div className="bg-theme-card rounded-xl border border-border-light p-5">
          <h2 className="font-bold text-text-primary mb-2">¿Cuándo puedo devolver un producto?</h2>
          <p>Tienes hasta 7 días calendario después de recibir tu pedido para solicitar una devolución o cambio, siempre que el producto esté en perfectas condiciones, sin uso y con su empaque original.</p>
        </div>

        <div className="bg-theme-card rounded-xl border border-border-light p-5">
          <h2 className="font-bold text-text-primary mb-2">¿Qué productos no tienen devolución?</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Productos personalizados o encargos especiales</li>
            <li>Artículos en oferta o liquidación</li>
            <li>Productos que hayan sido usados o dañados por el cliente</li>
          </ul>
        </div>

        <div className="bg-theme-card rounded-xl border border-border-light p-5">
          <h2 className="font-bold text-text-primary mb-2">¿Cómo solicito una devolución?</h2>
          <p>Escríbenos al WhatsApp <strong>+51 981 555 864</strong> indicando tu número de pedido, el producto a devolver y el motivo. Te responderemos en un plazo de 24 horas hábiles.</p>
        </div>

        <div className="bg-theme-card rounded-xl border border-border-light p-5">
          <h2 className="font-bold text-text-primary mb-2">¿Quién paga el envío de la devolución?</h2>
          <p>Si la devolución es por un error nuestro o un producto defectuoso, Yalú cubre el costo del envío. En otros casos, el costo corre por cuenta del cliente.</p>
        </div>

        <div className="bg-theme-card rounded-xl border border-border-light p-5">
          <h2 className="font-bold text-text-primary mb-2">¿Cuándo recibo mi reembolso?</h2>
          <p>Una vez recibido y verificado el producto, procesamos el reembolso en un plazo de 3 a 5 días hábiles por el mismo medio de pago utilizado.</p>
        </div>
      </div>
    </div>
  )
}
