/** Precios del simulador, en soles. El mayor es el cupo de un cliente nuevo en el backend. */
export const PRICE = { min: 40, max: 300, step: 10, initial: 240 };

/** Días desde la compra en que vence cada cuota. Copia de las reglas del backend. */
export const INSTALLMENT_DAYS = [0, 15, 30, 45];

/** Pasos de una compra, en orden. */
export const PURCHASE_STEPS = [
  {
    title: 'Elige sys-bnpl al pagar',
    detail: 'La tienda te trae aquí con tu pedido. Entras con un código que llega a tu correo.',
  },
  {
    title: 'Revisa tus 4 fechas',
    detail: 'Antes de aceptar ves cuánto pagas y cuándo.',
  },
  {
    title: 'Paga la primera cuota',
    detail: 'La tienda prepara tu pedido. Las otras tres se pagan cada 15 días, desde Mis compras.',
  },
];

/** La mora y el cupo son una copia de `src/config/business-rules.ts` del backend. Si cambian allí, cambia esto. */
export const QUESTIONS = [
  {
    question: '¿Cuánto me cuesta?',
    answer: 'Lo mismo que el producto. No hay intereses; solo pagas de más si te atrasas.',
  },
  {
    question: '¿Qué pasa si me atraso?',
    answer:
      'Se suman S/ 5.00 por cada cuota vencida, con un máximo de S/ 15.00 por compra. También pierdes puntos y no puedes hacer otra compra hasta ponerte al día.',
  },
  {
    question: '¿Hasta cuánto puedo comprar?',
    answer: 'Empiezas con un cupo de S/ 300.00 y puedes llegar a S/ 600.00 si pagas a tiempo.',
  },
  {
    question: '¿Qué necesito para comprar?',
    answer: 'Un correo, tu nombre y tu DNI. Entras con un código que enviamos a tu correo.',
  },
  {
    question: '¿Puedo devolver una compra?',
    answer:
      'Sí, con la tienda. Cuando ella registra la devolución, te regresamos lo que pagaste y anulamos las cuotas que faltan.',
  },
  {
    question: '¿El dinero es real?',
    answer:
      'No. Es un proyecto de demostración: los pagos se hacen en los entornos de prueba de cada pasarela.',
  },
];
