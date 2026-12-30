import { Component } from '@angular/core';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { RULES } from '../../home.variable';

/** La comisión, lo único que paga la tienda. */
@Component({
  selector: 'app-pricing',
  imports: [RevealDirective],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.css',
})
export class PricingComponent {
  protected readonly commissionPercent = RULES.commissionPercent;
}
