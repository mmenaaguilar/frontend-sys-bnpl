import { Component, inject, input, linkedSignal, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { PlannedInstallment, Quote } from '@core/models/credit.model';
import type { Money } from '@core/models/money.model';
import type { Order } from '@core/models/order.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { ExternalNavigationService } from '@core/services/external-navigation.service';
import { MessagesService } from '@core/services/messages.service';
import { PurchasesService } from '@core/services/purchases.service';
import { errorMessage } from '@core/utils/api-error';
import { InstallmentListComponent } from '@shared/components-bnpl/installment-list/installment-list.component';
import { PaymentMethodPickerComponent } from '@shared/components-bnpl/payment-method-picker/payment-method-picker.component';
import { ConfirmGenericComponent } from '@shared/components-generic/confirm-generic/confirm-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { CheckoutService } from './checkout.service';
import { REJECTIONS } from './checkout.variable';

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

/** Página a la que la tienda envía al cliente para comprar en cuotas. */
@Component({
  selector: 'app-checkout',
  imports: [
    ConfirmGenericComponent,
    StateGenericComponent,
    InstallmentListComponent,
    MoneyPipe,
    PaymentMethodPickerComponent,
  ],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent {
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
  /** Se pregunta si quiere cancelar. */
  protected readonly isLeaving = signal(false);

  private readonly messages = inject(MessagesService);
  private readonly service = inject(CheckoutService);
  private readonly purchases = inject(PurchasesService);
  private readonly router = inject(Router);
  private readonly navigation = inject(ExternalNavigationService);

  /** Crea la compra y lleva a pagar la primera cuota. */
  protected async pay(): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.messages.clear();
    try {
      const { creditId } = await this.service.createCredit(this.orderId());
      const outcome = await this.purchases.startPayment(creditId, 1, this.method());
      if (outcome.status === 'ready') this.navigation.go(outcome.paymentUrl);
      else await this.router.navigate(['/credits', creditId]);
    } catch (error) {
      this.messages.error(errorMessage(error));
      this.isSending.set(false);
    }
  }

  /** Vuelve a la tienda sin pagar. El pedido sigue pendiente. */
  protected leave(returnUrl: string): void {
    this.navigation.go(returnUrl);
  }

  private async load(orderId: string): Promise<CheckoutView | undefined> {
    const [order, credits] = await Promise.all([
      this.purchases.getOrder(orderId),
      this.purchases.getCredits(),
    ]);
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
        methods: await this.purchases.getPaymentMethods(),
      };
    }
    if (credit) {
      await this.router.navigate(['/credits', credit.id], { replaceUrl: true });
      return undefined;
    }
    if (order.status !== 'pending') return { kind: 'unavailable', order };

    const [quote, methods] = await Promise.all([
      this.service.getQuote(orderId),
      this.purchases.getPaymentMethods(),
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
    const { nextPayment } = await this.purchases.getCredit(creditId);
    return nextPayment?.hasOpenAttempt ?? false;
  }
}
