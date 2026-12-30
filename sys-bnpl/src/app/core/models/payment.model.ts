import type { Money } from './money.model';

export type ChargeOutcome =
  | { readonly status: 'ready'; readonly paymentUrl: string }
  | { readonly status: 'rejected'; readonly reason: string }
  | { readonly status: 'uncertain' }
  | { readonly status: 'paid' };

export interface PaymentHistory {
  readonly reference: string;
  readonly status: 'pending' | 'paid';
  /** Hay un intento sin resultado definitivo. */
  readonly hasOpenAttempt: boolean;
  readonly entries: readonly {
    readonly type: 'attempt' | 'webhook' | 'refund';
    readonly method: string;
    readonly status?: string;
    readonly reason?: string;
  }[];
}

export interface SimulatedCharge {
  readonly amount: Money;
  readonly status: 'pending' | 'approved' | 'rejected' | 'closed';
  readonly returnUrl: string;
}
