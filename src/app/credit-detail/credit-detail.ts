import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { errorMessage } from '../core/api/api-error';
import type { Credit, Order } from '../core/api/api.models';
import { BnplApi } from '../core/api/bnpl-api';
import { MoneyPipe } from '../core/format/money.pipe';
import { ExternalNavigation } from '../core/navigation/external-navigation';
import { InstallmentList } from '../installments/installment-list';

interface CreditView {
  readonly credit: Credit;
  readonly order: Order;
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
  imports: [InstallmentList, MoneyPipe],
  templateUrl: './credit-detail.html',
  styleUrl: './credit-detail.css',
})
export class CreditDetail {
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
  protected readonly rejection = computed(() => {
    const last = this.data()
      ?.credit.nextPayment?.entries.filter(({ type }) => type === 'attempt')
      .at(-1);
    return last?.status === 'rejected'
      ? (last.reason ?? 'La pasarela rechazó el pago.')
      : undefined;
  });
  protected readonly isSending = signal(false);
  protected readonly problem = signal('');
  protected readonly errorMessage = errorMessage;

  private readonly api = inject(BnplApi);
  private readonly navigation = inject(ExternalNavigation);

  /** Abre el pago de la siguiente cuota, o continúa el que quedó abierto. */
  protected async pay(installment: number): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.problem.set('');
    try {
      const outcome = await this.api.startPayment(this.id(), installment);
      if (outcome.status === 'ready') {
        this.navigation.go(outcome.paymentUrl);
        return;
      }
      if (outcome.status === 'uncertain') {
        this.problem.set('Todavía no sabemos el resultado de tu pago. No lo repitas.');
      }
      this.view.reload();
    } catch (error) {
      this.problem.set(errorMessage(error));
    }
    this.isSending.set(false);
  }

  private async load(creditId: string): Promise<CreditView> {
    const credit = await this.confirmed(await this.api.getCredit(creditId));
    return { credit, order: await this.api.getOrder(credit.orderId) };
  }

  /** Si hay un pago en espera, lo verifica una vez y vuelve a pedir la compra. */
  private async confirmed(credit: Credit): Promise<Credit> {
    if (!credit.nextPayment?.hasOpenAttempt) return credit;
    try {
      await this.api.verifyPayment(credit.nextPayment.reference);
      return await this.api.getCredit(credit.id);
    } catch {
      return credit;
    }
  }
}
