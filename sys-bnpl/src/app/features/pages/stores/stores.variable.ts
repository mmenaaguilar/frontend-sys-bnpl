import type { Money } from '@core/models/money.model';

const soles = (amount: number): Money => ({ cents: amount * 100, currency: 'PEN' });

/** Copia de las reglas del backend, en `src/config/business-rules.ts`. Si cambian allí, cambia esto. */
export const COMMISSION_PERCENT = 8;

/** Montos del simulador, en soles. */
export const SALE = { min: 50, max: 600, step: 10, initial: 300 };

/** Ventas inventadas para el panel de la portada, en orden de llegada. Al terminar, se repiten. */
export const EXAMPLE_SALES = [
  { product: 'Mochila de 30 litros', amount: soles(160) },
  { product: 'Casaca impermeable', amount: soles(240) },
  { product: 'Zapatillas de montaña', amount: soles(300) },
  { product: 'Bolsa de dormir', amount: soles(180) },
  { product: 'Bastones de caminata', amount: soles(120) },
  { product: 'Carpa para 2 personas', amount: soles(280) },
];

/** Pasos de una venta, en orden. */
export const SALE_STEPS = [
  {
    title: 'Tu tienda crea el pedido',
    detail:
      'Tu servidor nos envía el monto y qué se vende. Te devolvemos a dónde llevar al cliente.',
  },
  {
    title: 'El cliente paga la primera cuota',
    detail: 'Ve sus 4 fechas, acepta y paga con el medio que prefiera.',
  },
  {
    title: 'Te llega el aviso firmado',
    detail:
      'Compruebas la firma y sabes que la compra es real, sin depender de que el cliente vuelva.',
  },
  {
    title: 'Entregas el producto',
    detail: 'Las otras cuotas las cobramos nosotros. Si el cliente se atrasa, no es tu problema.',
  },
];

export const ORDER_REQUEST = `POST /orders
x-merchant-key: TU_CLAVE_SECRETA
content-type: application/json

{
  "merchantOrderId": "A-1042",
  "amountCents": 30000,
  "description": "Zapatillas de montaña",
  "successUrl": "https://mitienda.pe/pedidos/A-1042",
  "cancelUrl": "https://mitienda.pe/carrito"
}`;

export const ORDER_NOTICE = `POST https://mitienda.pe/avisos
x-sys-bnpl-signature: t=1767225600,v1=5f2b…

{
  "id": "3f0c…",
  "type": "order.approved",
  "orderId": "9b1d…",
  "merchantOrderId": "A-1042",
  "createdAt": "2026-01-01T00:00:00.000Z"
}`;

export const QUESTIONS = [
  {
    question: '¿Cuándo entrego el producto?',
    answer:
      'Cuando te llegue el aviso order.approved con una firma correcta. Que el cliente vuelva a tu página no prueba el pago.',
  },
  {
    question: '¿Qué pasa si mi servidor no responde?',
    answer: 'Reintentamos el aviso. También puedes ver los que fallaron en tu panel y reenviarlos.',
  },
  {
    question: '¿Cómo devuelvo una venta?',
    answer:
      'Tu tienda registra la devolución completa. Le regresamos al cliente lo que pagó, anulamos sus cuotas y te devolvemos la comisión.',
  },
  {
    question: '¿Qué pasa si el cliente se atrasa?',
    answer: 'La mora y los avisos son entre el cliente y sys-bnpl. Tu venta no cambia.',
  },
  {
    question: '¿El dinero es real?',
    answer:
      'No. Es un proyecto de demostración: los pagos se hacen en los entornos de prueba de cada pasarela.',
  },
];
