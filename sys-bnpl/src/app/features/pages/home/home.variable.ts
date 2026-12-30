import type { Money } from '@core/models/money.model';

const soles = (amount: number): Money => ({ cents: amount * 100, currency: 'PEN' });

/** Copia de las reglas del backend, en `src/config/business-rules.ts`. Si cambian allí, cambia esto. */
export const RULES = {
  commissionPercent: 8,
  maxCollaborators: 10,
  lateFee: soles(5),
  maxLateFee: soles(15),
  firstLimit: soles(300),
  topLimit: soles(600),
};

/** Venta de ejemplo: lo que paga el cliente, la comisión y lo que recibe la tienda. */
export const EXAMPLE = {
  total: soles(300),
  commission: soles(24),
  net: soles(276),
  installments: ['Hoy', '15 días', '30 días', '45 días'].map((when) => ({
    when,
    amount: soles(75),
  })),
};

/** Pedidos inventados para la ventana de la portada. El primero llega mientras se mira. */
export const EXAMPLE_ORDERS = [
  { id: 'A-1042', product: 'Zapatillas de montaña', amount: soles(300) },
  { id: 'A-1041', product: 'Casaca impermeable', amount: soles(240) },
  { id: 'A-1040', product: 'Mochila de 30 litros', amount: soles(160) },
];

export const PAYMENT_METHODS = ['Mercado Pago', 'Stripe', 'PayPal'];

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
    answer:
      'Se le suma una mora fija por cuota, pierde puntos y no puede hacer otra compra hasta ponerse al día. Tu venta no cambia.',
  },
  {
    question: '¿Qué necesita el cliente para comprar?',
    answer: 'Un correo, su nombre y su DNI. Entra con un código que enviamos a su correo.',
  },
  {
    question: '¿El dinero es real?',
    answer:
      'No. Es un proyecto de demostración: los pagos se hacen en los entornos de prueba de cada pasarela.',
  },
];
