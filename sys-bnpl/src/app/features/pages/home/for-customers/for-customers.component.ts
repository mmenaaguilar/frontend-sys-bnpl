import { Component } from '@angular/core';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { EXAMPLE, RULES } from '../home.variable';

/** Lo que gana el cliente al pagar en cuotas. */
@Component({
  selector: 'app-for-customers',
  imports: [MoneyPipe, RevealDirective],
  templateUrl: './for-customers.component.html',
  styleUrl: './for-customers.component.css',
})
export class ForCustomersComponent {
  protected readonly example = EXAMPLE;
  protected readonly rules = RULES;
}
