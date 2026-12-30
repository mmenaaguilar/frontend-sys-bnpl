import { Component } from '@angular/core';
import type { Money } from '@core/models/money.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { COMMISSION_PERCENT, EXAMPLE_SALE } from '../../stores.variable';

/** Lo que recibe la tienda de una venta, después de la comisión. */
@Component({
  selector: 'app-pricing',
  imports: [MoneyPipe, RevealDirective],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.css',
})
export class PricingComponent {
  protected readonly total = EXAMPLE_SALE;
  protected readonly net: Money = {
    ...EXAMPLE_SALE,
    cents: (EXAMPLE_SALE.cents * (100 - COMMISSION_PERCENT)) / 100,
  };
}
