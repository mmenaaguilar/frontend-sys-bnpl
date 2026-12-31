import type { Money } from './money.model';

export interface Order {
  readonly id: string;
  readonly merchantName: string;
  readonly amount: Money;
  readonly description: string;
  readonly status: 'pending' | 'approved' | 'cancelled' | 'returned';
  /** Página de la tienda a la que debe volver el cliente. */
  readonly returnUrl: string;
}
