import { Component } from '@angular/core';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { RULES } from '../home.variable';

/** Lo que le cuesta al cliente y hasta dónde llega su cupo. */
@Component({
  selector: 'app-for-customers',
  imports: [MoneyPipe, RevealDirective],
  templateUrl: './for-customers.component.html',
  styleUrl: './for-customers.component.css',
})
export class ForCustomersComponent {
  protected readonly rules = RULES;
}
