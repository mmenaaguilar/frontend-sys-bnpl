import type { Money } from './money.model';

/** Situación del negocio. Solo la ve el administrador. */
export interface Portfolio {
  readonly activeCredits: number;
  readonly overdueCredits: number;
  readonly outstanding: Money;
  readonly overdue: Money;
  readonly commissions: Money;
  readonly lateFees: Money;
  readonly losses: Money;
  readonly result: { readonly type: 'profit' | 'loss'; readonly amount: Money };
}
