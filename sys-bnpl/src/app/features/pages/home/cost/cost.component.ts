import { Component } from '@angular/core';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { RULES } from '../home.variable';

/** Lo que paga el cliente: nada extra, salvo que se atrase. */
@Component({
  selector: 'app-cost',
  imports: [MoneyPipe],
  templateUrl: './cost.component.html',
  styleUrl: './cost.component.css',
})
export class CostComponent {
  protected readonly rules = RULES;
}
