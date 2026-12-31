import { Component, computed, inject, input, linkedSignal, resource, signal } from '@angular/core';
import type { Credit } from '@core/models/credit.model';
import type { Order } from '@core/models/order.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { ExternalNavigationService } from '@core/services/external-navigation.service';
import { MessagesService } from '@core/services/messages.service';
import { PurchasesService } from '@core/services/purchases.service';
import { errorMessage } from '@core/utils/api-error';
import { InstallmentListComponent } from '@shared/components-bnpl/installment-list/installment-list.component';
import { PaymentMethodPickerComponent } from '@shared/components-bnpl/payment-method-picker/payment-method-picker.component';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { CreditDetailService } from './credit-detail.service';

interface CreditView {
  readonly credit: Credit;
  readonly order: Order;
  readonly methods: readonly string[];
}

const nextInstallment = ({ installments }: Credit) =>
  installments.find(({ status }) => status === 'pending' || status === 'overdue');

const paidCount = ({ installments }: Credit) =>
  installments.filter(({ status }) => status === 'paid').length;

function titleOf(credit: Credit): string {
  const { status, installments } = credit;
  const paid = paidCount(credit);
  switch (status) {
    case 'pending':
      return 'Falta pagar la primera cuota';
    case 'active':
      return paid === 1 ? 'Compra aprobada' : `Llevas ${paid} de ${installments.length} cuotas`;
    case 'overdue':
      return 'Tienes una cuota atrasada';
    case 'paid':
      return 'Terminaste de pagar';
    case 'written-off':
      return 'Tu deuda sigue pendiente';
    case 'returned':
      return 'Compra devuelta';
    case 'cancelled':
      return 'Compra anulada';
  }
}

/** Una compra: el resultado del pago y sus cuotas. */
@Component({
  selector: 'app-credit-detail',
  imports: [
    NoticeGenericComponent,
    StateGenericComponent,
    InstallmentListComponent,
    MoneyPipe,
    PaymentMethodPickerComponent,
  ],
  templateUrl: './credit-detail.component.html',
  styleUrl: './credit-detail.component.css',
})
export class CreditDetailComponent {
  readonly id = input.required<string>();

  protected readonly view = resource({
    params: () => this.id(),
    loader: ({ params }) => this.load(params),
  });
  protected readonly data = computed(() => (this.view.hasValue() ? this.view.value() : undefined));
  protected readonly title = computed(() => {
    const data = this.data();
    if (!data) return '';
    if (this.isConfirming()) return 'Esperando la confirmación de tu pago';
    return this.rejection() ? 'El pago no se completó' : titleOf(data.credit);
  });
  /** Solo se pagó la primera cuota: la tienda espera al cliente. */
  protected readonly isNewPurchase = computed(() => {
    const credit = this.data()?.credit;
    return (
      credit?.status === 'active' &&
      paidCount(credit) === 1 &&
      !this.isConfirming() &&
      !this.rejection()
    );
  });
  protected readonly next = computed(() => {
    const data = this.data();
    return data && nextInstallment(data.credit);
  });
  /** El backend todavía no confirma el resultado de un pago. */
  protected readonly isConfirming = computed(() => {
    const payment = this.data()?.credit.nextPayment;
    return payment !== undefined && (payment.hasOpenAttempt || payment.status === 'paid');
  });
  private readonly lastAttempt = computed(() =>
    this.data()
      ?.credit.nextPayment?.entries.filter(({ type }) => type === 'attempt')
      .at(-1),
  );
  protected readonly rejection = computed(() => {
    const last = this.lastAttempt();
    return last?.status === 'rejected'
      ? (last.reason ?? 'La pasarela rechazó el pago.')
      : undefined;
  });
  /** Un pago abierto continúa con su mismo medio. */
  protected readonly method = linkedSignal(() => {
    const methods = this.data()?.methods ?? [];
    const last = this.lastAttempt()?.method;
    return last && (this.isConfirming() || methods.includes(last)) ? last : (methods[0] ?? '');
  });
  protected readonly isSending = signal(false);

  private readonly messages = inject(MessagesService);
  private readonly service = inject(CreditDetailService);
  private readonly purchases = inject(PurchasesService);
  private readonly navigation = inject(ExternalNavigationService);

  /** Abre el pago de la siguiente cuota, o continúa el que quedó abierto. */
  protected async pay(installment: number): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.messages.clear();
    try {
      const outcome = await this.purchases.startPayment(this.id(), installment, this.method());
      if (outcome.status === 'ready') {
        this.navigation.go(outcome.paymentUrl);
        return;
      }
      if (outcome.status === 'uncertain') {
        this.messages.error('Todavía no sabemos el resultado de tu pago. No lo repitas.');
      }
      this.view.reload();
    } catch (error) {
      this.messages.error(errorMessage(error));
    }
    this.isSending.set(false);
  }

  private async load(creditId: string): Promise<CreditView> {
    const credit = await this.confirmed(await this.purchases.getCredit(creditId));
    const [order, methods] = await Promise.all([
      this.purchases.getOrder(credit.orderId),
      nextInstallment(credit) ? this.purchases.getPaymentMethods() : [],
    ]);
    return { credit, order, methods };
  }

  /** Si hay un pago en espera, lo verifica una vez y vuelve a pedir la compra. */
  private async confirmed(credit: Credit): Promise<Credit> {
    if (!credit.nextPayment?.hasOpenAttempt) return credit;
    try {
      await this.service.verifyPayment(credit.nextPayment.reference);
      return await this.purchases.getCredit(credit.id);
    } catch {
      return credit;
    }
  }
}
