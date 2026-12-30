import { Component } from '@angular/core';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { LIMIT_LEVELS, RULES } from '../home.variable';

/** Cómo sube el cupo del cliente con sus puntos. */
@Component({
  selector: 'app-credit-limit',
  imports: [MoneyPipe],
  templateUrl: './credit-limit.component.html',
  styleUrl: './credit-limit.component.css',
})
export class CreditLimitComponent {
  protected readonly levels = LIMIT_LEVELS;
  protected readonly rules = RULES;
}
