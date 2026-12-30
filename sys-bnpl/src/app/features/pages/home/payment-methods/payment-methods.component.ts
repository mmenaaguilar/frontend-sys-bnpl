import { Component, signal } from '@angular/core';
import { PAYMENT_METHODS } from '../home.variable';

/** Veces que se repiten los medios. Par, porque la cinta avanza media vuelta y empieza otra vez. */
const COPIES = 10;

/** Cinta en movimiento con los medios con los que paga el cliente. */
@Component({
  selector: 'app-payment-methods',
  templateUrl: './payment-methods.component.html',
  styleUrl: './payment-methods.component.css',
})
export class PaymentMethodsComponent {
  protected readonly isPaused = signal(false);
  protected readonly items = Array.from({ length: COPIES }, (_, copy) =>
    PAYMENT_METHODS.map((method) => ({
      ...method,
      id: `${method.name} ${copy}`,
      isCopy: copy > 0,
    })),
  ).flat();
}
