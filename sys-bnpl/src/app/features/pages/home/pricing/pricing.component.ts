import { Component } from '@angular/core';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { EXAMPLE, RULES } from '../home.variable';

/** La comisión, con el ejemplo de una venta. */
@Component({
  selector: 'app-pricing',
  imports: [MoneyPipe, RevealDirective],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.css',
})
export class PricingComponent {
  protected readonly example = EXAMPLE;
  protected readonly rules = RULES;
}
