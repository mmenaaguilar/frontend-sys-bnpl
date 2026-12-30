import { Component, computed, signal } from '@angular/core';
import type { Money } from '@core/models/money.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { RangeGenericComponent } from '@shared/components-generic/range-generic/range-generic.component';
import { INSTALLMENT_DAYS, PRICE } from '../../home.variable';

const DAY_MS = 24 * 60 * 60 * 1_000;
const SHORT_DATE = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'short',
  timeZone: 'America/Lima',
});

/** Simulador: el cliente mueve el precio y ve sus cuotas con fechas reales. */
@Component({
  selector: 'app-installment-simulator',
  imports: [MoneyPipe, RangeGenericComponent],
  templateUrl: './installment-simulator.component.html',
  styleUrl: './installment-simulator.component.css',
})
export class InstallmentSimulatorComponent {
  protected readonly limits = PRICE;
  protected readonly price = signal(PRICE.initial);
  protected readonly total = computed<Money>(() => ({
    cents: this.price() * 100,
    currency: 'PEN',
  }));
  protected readonly installment = computed<Money>(() => ({
    cents: this.total().cents / INSTALLMENT_DAYS.length,
    currency: 'PEN',
  }));
  /** Altura de las barras: crece con el precio. */
  protected readonly height = computed(() => 25 + (this.price() / PRICE.max) * 75);
  protected readonly dates = INSTALLMENT_DAYS.map((days) =>
    days === 0 ? 'Hoy' : SHORT_DATE.format(Date.now() + days * DAY_MS),
  );
}
