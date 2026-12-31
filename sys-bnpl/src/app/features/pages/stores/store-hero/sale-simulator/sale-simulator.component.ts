import { Component, computed, signal } from '@angular/core';
import type { Money } from '@core/models/money.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { RangeGenericComponent } from '@shared/components-generic/range-generic/range-generic.component';
import { COMMISSION_PERCENT, SALE } from '../../stores.variable';

const pen = (cents: number): Money => ({ cents, currency: 'PEN' });

/** Simulador: la tienda mueve el monto de una venta y ve cuánto recibe. */
@Component({
  selector: 'app-sale-simulator',
  imports: [MoneyPipe, RangeGenericComponent],
  templateUrl: './sale-simulator.component.html',
  styleUrl: './sale-simulator.component.css',
})
export class SaleSimulatorComponent {
  protected readonly limits = SALE;
  protected readonly amount = signal(SALE.initial);
  protected readonly sale = computed(() => pen(this.amount() * 100));
  protected readonly commission = computed(() => pen(this.amount() * COMMISSION_PERCENT));
  protected readonly net = computed(() => pen(this.sale().cents - this.commission().cents));
}
