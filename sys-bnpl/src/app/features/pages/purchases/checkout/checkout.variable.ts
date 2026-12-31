import type { RejectionReason } from '@core/models/credit.model';
import { path } from '@core/utils/path';

export const CHECKOUT_ENDPOINTS = {
  quote: (orderId: string) => path`/orders/${orderId}/quote`,
  credits: path`/credits`,
  creditOf: (orderId: string) => path`/credits?orderId=${orderId}`,
};

/** Por qué no se aprueba una compra. */
export const REJECTIONS: Record<RejectionReason, string> = {
  blocked: 'Tienes una cuota atrasada. Ponte al día para volver a comprar.',
  'too-many-active-purchases':
    'Ya tienes el máximo de compras a la vez. Termina de pagar una para hacer otra.',
  'limit-exceeded': 'El monto supera tu cupo disponible.',
};
