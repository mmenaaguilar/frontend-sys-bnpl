import { Component } from '@angular/core';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { SALE_STEPS } from '../stores.variable';

/** El camino de una venta, del pedido a la entrega. */
@Component({
  selector: 'app-sale-path',
  imports: [RevealDirective],
  templateUrl: './sale-path.component.html',
  styleUrl: './sale-path.component.css',
})
export class SalePathComponent {
  protected readonly steps = SALE_STEPS;
}
