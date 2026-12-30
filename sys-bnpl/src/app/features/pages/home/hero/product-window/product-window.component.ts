import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import type { Money } from '@core/models/money.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { prefersStillness } from '@core/utils/motion';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { EXAMPLE_ORDERS, RULES } from '../../home.variable';

/** Panel de una tienda, con datos de ejemplo, en el que entra una venta. */
@Component({
  selector: 'app-product-window',
  imports: [MoneyPipe, RevealDirective],
  templateUrl: './product-window.component.html',
  styleUrl: './product-window.component.css',
})
export class ProductWindowComponent {
  /** Momento de la venta nueva: aún no llega, espera el pago o ya está pagada. */
  protected readonly stage = signal<'none' | 'waiting' | 'paid'>(
    prefersStillness() ? 'paid' : 'none',
  );
  protected readonly orders = computed(() =>
    EXAMPLE_ORDERS.slice(this.stage() === 'none' ? 1 : 0).map((order, index) => ({
      ...order,
      isPaid: this.stage() !== 'waiting' || index > 0,
    })),
  );
  protected readonly totals = computed(() => {
    const sales = this.orders()
      .filter((order) => order.isPaid)
      .reduce((sum, { amount }) => sum + amount.cents, 0);
    const commission = (sales * RULES.commissionPercent) / 100;
    const pen = (cents: number): Money => ({ cents, currency: 'PEN' });
    return [
      { label: 'Ventas', amount: pen(sales) },
      { label: `Comisión (${RULES.commissionPercent} %)`, amount: pen(commission) },
      { label: 'Recibiste', amount: pen(sales - commission) },
    ];
  });

  private readonly timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  /** Hace llegar la venta y, un momento después, la da por pagada. */
  protected play(): void {
    this.timers.push(
      setTimeout(() => this.stage.set('waiting'), 1_200),
      setTimeout(() => this.stage.set('paid'), 3_200),
    );
  }
}
