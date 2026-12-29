export interface Money {
  readonly cents: number;
  readonly currency: 'PEN' | 'USD';
}

export interface Order {
  readonly id: string;
  readonly merchantName: string;
  readonly amount: Money;
  readonly description: string;
  readonly status: 'pending' | 'approved' | 'cancelled' | 'returned';
  /** Página de la tienda a la que debe volver el cliente. */
  readonly returnUrl: string;
}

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

/** Cuenta con la sesión abierta. */
export interface Account {
  readonly id: string;
  readonly email: string;
  readonly name?: string;
  /** `newcomer` aún no completa su nombre y su DNI. */
  readonly role: 'newcomer' | 'customer' | 'admin';
  readonly hasPassword: boolean;
}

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
