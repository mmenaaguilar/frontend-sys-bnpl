import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import type { Money } from '@core/models/money.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { COMMISSION_PERCENT, EXAMPLE_SALES } from '../../stores.variable';

const VISIBLE_ORDERS = 3;
const FIRST_ORDER_ID = 1040;
/** Tiempo entre un cambio y el siguiente: llega un pedido y luego se paga. */
const CHANGE_MS = 2_000;

const saleAt = (index: number) => EXAMPLE_SALES[index % EXAMPLE_SALES.length]!;
const pen = (cents: number): Money => ({ cents, currency: 'PEN' });

/** Panel de una tienda, con datos de ejemplo, al que siguen llegando ventas. */
@Component({
  selector: 'app-product-window',
  imports: [MoneyPipe, RevealDirective],
  templateUrl: './product-window.component.html',
  styleUrl: './product-window.component.css',
})
export class ProductWindowComponent {
  /** Con el mouse encima se detiene, para leerlo con calma. */
  protected readonly isPaused = signal(false);
  private readonly arrived = signal(VISIBLE_ORDERS);
  private readonly isLastWaiting = signal(false);
  private timer?: ReturnType<typeof setInterval>;

  protected readonly orders = computed(() =>
    Array.from({ length: VISIBLE_ORDERS }, (_, position) => {
      const index = this.arrived() - 1 - position;
      return {
        ...saleAt(index),
        id: `A-${FIRST_ORDER_ID + index}`,
        isPaid: position > 0 || !this.isLastWaiting(),
      };
    }),
  );
  protected readonly totals = computed(() => {
    const paid = this.arrived() - (this.isLastWaiting() ? 1 : 0);
    const sales = Array.from({ length: paid }, (_, index) => saleAt(index).amount.cents).reduce(
      (sum, cents) => sum + cents,
      0,
    );
    const commission = (sales * COMMISSION_PERCENT) / 100;
    return [
      { label: 'Ventas', amount: pen(sales) },
      { label: 'Comisión', amount: pen(commission) },
      { label: 'Recibiste', amount: pen(sales - commission) },
    ];
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  /** Empieza a recibir ventas. */
  protected play(): void {
    this.timer = setInterval(() => this.advance(), CHANGE_MS);
  }

  /** Da por pagado el pedido que espera o, si no hay, hace llegar otro. */
  private advance(): void {
    if (this.isPaused() || document.hidden) return;
    if (!this.isLastWaiting()) this.arrived.update((count) => count + 1);
    this.isLastWaiting.update((isWaiting) => !isWaiting);
  }
}
