import { Component } from '@angular/core';
import type { Money } from '@core/models/money.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { EXAMPLE, RULES } from '../../home.variable';

/** Lo que recibe la tienda de una venta, después de la comisión. */
@Component({
  selector: 'app-pricing',
  imports: [MoneyPipe, RevealDirective],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.css',
})
export class PricingComponent {
  protected readonly total = EXAMPLE.total;
  protected readonly net: Money = {
    ...EXAMPLE.total,
    cents: (EXAMPLE.total.cents * (100 - RULES.commissionPercent)) / 100,
  };
}
