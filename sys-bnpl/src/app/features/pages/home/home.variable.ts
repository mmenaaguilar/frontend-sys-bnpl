import type { Money } from '@core/models/money.model';

const soles = (amount: number): Money => ({ cents: amount * 100, currency: 'PEN' });

/** Compra de ejemplo de la portada. */
export const EXAMPLE = {
  total: soles(300),
  installments: ['Hoy', '15 días', '30 días', '45 días'].map((when) => ({
    when,
    amount: soles(75),
  })),
};

/** Copia de las reglas del backend, en `src/config/business-rules.ts`. Si cambian allí, cambia esto. */
export const RULES = {
  lateFee: soles(5),
  maxLateFee: soles(15),
  minimumPurchase: soles(100),
  limitWaitDays: 60,
  maxActivePurchases: 3,
  commissionPercent: 8,
  maxCollaborators: 10,
};

/** Cupo que corresponde a cada cantidad de puntos. */
export const LIMIT_LEVELS = [
  { points: 0, limit: soles(300) },
  { points: 40, limit: soles(400) },
  { points: 100, limit: soles(500) },
  { points: 180, limit: soles(600) },
];

export const QUESTIONS = [
  {
    question: '¿Qué pasa si me atraso?',
    answer:
      'Se suma una mora fija por cada cuota vencida, pierdes puntos y no puedes hacer otra compra hasta ponerte al día.',
  },
  {
    question: '¿Puedo devolver una compra?',
    answer:
      'Sí, con la tienda. Cuando ella registra la devolución, te regresamos todo lo que pagaste por el mismo medio y anulamos las cuotas que faltan.',
  },
  {
    question: '¿Con qué puedo pagar?',
    answer:
      'Con Mercado Pago, Stripe o PayPal, según los medios que estén activos. PayPal cobra en dólares.',
  },
  {
    question: '¿Qué necesito para comprar?',
    answer:
      'Un correo, tu nombre y tu DNI. Entras con un código que enviamos a tu correo, sin crear una contraseña.',
  },
  {
    question: '¿El dinero es real?',
    answer:
      'No. Es un proyecto de demostración: los pagos se hacen en los entornos de prueba de cada pasarela.',
  },
];
