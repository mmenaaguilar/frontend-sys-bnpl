import { Component } from '@angular/core';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { EXAMPLE_ORDERS, RULES } from '../home.variable';

/** Lo que la tienda maneja desde su panel. */
@Component({
  selector: 'app-control',
  imports: [MoneyPipe, RevealDirective],
  templateUrl: './control.component.html',
  styleUrl: './control.component.css',
})
export class ControlComponent {
  protected readonly orders = EXAMPLE_ORDERS;
  protected readonly rules = RULES;
}
