import type { Money } from './money.model';
import type { PaymentHistory } from './payment.model';

export type InstallmentStatus = 'pending' | 'overdue' | 'paid' | 'cancelled';

export interface PlannedInstallment {
  readonly number: number;
  readonly amount: Money;
  readonly dueAt: string;
}

export interface Installment extends PlannedInstallment {
  readonly lateFee: Money;
  readonly status: InstallmentStatus;
}

export type RejectionReason = 'blocked' | 'too-many-active-purchases' | 'limit-exceeded';

export interface Quote {
  readonly total: Money;
  readonly installments: readonly PlannedInstallment[];
  readonly lateFeePerInstallment: Money;
  readonly maxLateFeePerCredit: Money;
  readonly assessment: {
    readonly approved: boolean;
    readonly availableLimit: Money;
    readonly reason?: RejectionReason;
  };
}

export interface ScoreMovement {
  readonly type: 'completed' | 'late' | 'returned' | 'loss';
  readonly purchaseId: string;
  readonly installment?: number;
  readonly points: number;
  readonly date: string;
}

/** Puntos, cupo y lo que falta para subir. Todo lo calcula el backend. */
export interface CreditProfile {
  readonly points: number;
  /** Total mínimo para que una compra dé puntos. */
  readonly minimumPurchase: Money;
  readonly creditLimit: Money;
  readonly availableLimit: Money;
  readonly activePurchases: number;
  readonly maxActivePurchases: number;
  readonly restriction?: Exclude<RejectionReason, 'limit-exceeded'>;
  readonly nextPurchaseLevel?: {
    readonly maxActivePurchases: number;
    readonly missingPoints: number;
  };
  readonly nextLimitLevel?: {
    readonly creditLimit: Money;
    readonly missingPoints: number;
    readonly missingDays: number;
  };
  readonly movements: readonly ScoreMovement[];
}

export type CreditStatus =
  'pending' | 'active' | 'overdue' | 'paid' | 'written-off' | 'returned' | 'cancelled';

export interface Credit {
  readonly id: string;
  readonly orderId: string;
  readonly merchantName: string;
  readonly description: string;
  readonly status: CreditStatus;
  readonly total: Money;
  readonly outstandingBalance: Money;
  readonly overdueBalance: Money;
  readonly installments: readonly Installment[];
  /** Pago de la siguiente cuota, si ya se intentó. Solo al pedir una compra. */
  readonly nextPayment?: PaymentHistory;
}

/** Una parte de las compras, primero la más reciente. */
export interface CreditPage {
  readonly credits: readonly Credit[];
  /** Cuántas hay en todas las páginas. */
  readonly total: number;
}
