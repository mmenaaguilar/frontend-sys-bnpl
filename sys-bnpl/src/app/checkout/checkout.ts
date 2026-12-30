import { Component, inject, input, linkedSignal, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { errorMessage } from '../core/api/api-error';
import type {
  Money,
  Order,
  PlannedInstallment,
  Quote,
  RejectionReason,
} from '../core/api/api.models';
import { BnplApi } from '../core/api/bnpl-api';
import { MoneyPipe } from '../core/format/money.pipe';
import { ExternalNavigation } from '../core/navigation/external-navigation';
import { InstallmentList } from '../installments/installment-list';
import { PaymentMethodPicker } from '../payment-methods/payment-method-picker';

type CheckoutView =
  | {
      readonly kind: 'offer';
      readonly order: Order;
      readonly quote: Quote;
      readonly methods: readonly string[];
    }
  | {
      readonly kind: 'resume';
      readonly order: Order;
      readonly installments: readonly PlannedInstallment[];
      readonly methods: readonly string[];
    }
  | {
      readonly kind: 'rejected';
      readonly order: Order;
      readonly message: string;
      readonly availableLimit: Money;
    }
  | { readonly kind: 'unavailable'; readonly order: Order };

const REJECTIONS: Record<RejectionReason, string> = {
  blocked: 'Tienes una cuota atrasada. Ponte al día para volver a comprar.',
  'too-many-active-purchases':
    'Ya tienes el máximo de compras a la vez. Termina de pagar una para hacer otra.',
  'limit-exceeded': 'El monto supera tu cupo disponible.',
};

/** Página a la que la tienda envía al cliente para comprar en cuotas. */
@Component({
  selector: 'app-checkout',
  imports: [InstallmentList, MoneyPipe, PaymentMethodPicker],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {
  readonly orderId = input.required<string>();

  protected readonly view = resource({
    params: () => this.orderId(),
    loader: ({ params }) => this.load(params),
  });
  protected readonly method = linkedSignal(() => {
    const view = this.view.hasValue() ? this.view.value() : undefined;
    return view && 'methods' in view ? (view.methods[0] ?? '') : '';
  });
  protected readonly accepted = signal(false);
  protected readonly isSending = signal(false);
  protected readonly problem = signal('');
  protected readonly errorMessage = errorMessage;

  private readonly api = inject(BnplApi);
  private readonly router = inject(Router);
  private readonly navigation = inject(ExternalNavigation);

  /** Crea la compra y lleva a pagar la primera cuota. */
  protected async pay(): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.problem.set('');
    try {
      const { creditId } = await this.api.createCredit(this.orderId());
      const outcome = await this.api.startPayment(creditId, 1, this.method());
      if (outcome.status === 'ready') this.navigation.go(outcome.paymentUrl);
      else await this.router.navigate(['/credits', creditId]);
    } catch (error) {
      this.problem.set(errorMessage(error));
      this.isSending.set(false);
    }
  }

  private async load(orderId: string): Promise<CheckoutView | undefined> {
    const [order, credits] = await Promise.all([this.api.getOrder(orderId), this.api.getCredits()]);
    const credit = credits.find((item) => item.orderId === orderId);
    if (credit?.status === 'pending' && !(await this.hasOpenPayment(credit.id))) {
      return {
        kind: 'resume',
        order,
        installments: credit.installments.map(({ number, amount, dueAt }) => ({
          number,
          amount,
          dueAt,
        })),
        methods: await this.api.getPaymentMethods(),
      };
    }
    if (credit) {
      await this.router.navigate(['/credits', credit.id], { replaceUrl: true });
      return undefined;
    }
    if (order.status !== 'pending') return { kind: 'unavailable', order };

    const [quote, methods] = await Promise.all([
      this.api.getQuote(orderId),
      this.api.getPaymentMethods(),
    ]);
    const { approved, reason, availableLimit } = quote.assessment;
    return approved
      ? { kind: 'offer', order, quote, methods }
      : {
          kind: 'rejected',
          order,
          message: reason ? REJECTIONS[reason] : 'No podemos aprobar esta compra.',
          availableLimit,
        };
  }

  /** Un pago abierto se continúa desde la compra, con su mismo medio. */
  private async hasOpenPayment(creditId: string): Promise<boolean> {
    const { nextPayment } = await this.api.getCredit(creditId);
    return nextPayment?.hasOpenAttempt ?? false;
  }
}
