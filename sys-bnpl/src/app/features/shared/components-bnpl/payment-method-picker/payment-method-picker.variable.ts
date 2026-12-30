/** Nombre y detalle de cada medio de pago. */
export const PAYMENT_METHODS: Record<string, { readonly name: string; readonly detail: string }> = {
  simulated: { name: 'Pasarela simulada', detail: 'Para probar, sin tarjeta' },
  'mercado-pago': { name: 'Mercado Pago', detail: 'Tarjeta o cuenta de Mercado Pago' },
  stripe: { name: 'Stripe', detail: 'Tarjeta de crédito o débito' },
  paypal: { name: 'PayPal', detail: 'Se cobra en dólares' },
};
