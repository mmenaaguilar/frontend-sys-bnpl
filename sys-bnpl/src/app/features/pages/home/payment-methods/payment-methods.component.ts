import { Component } from '@angular/core';
import { PAYMENT_METHODS } from '../home.variable';

/** Medios con los que paga el cliente. */
@Component({
  selector: 'app-payment-methods',
  templateUrl: './payment-methods.component.html',
  styleUrl: './payment-methods.component.css',
})
export class PaymentMethodsComponent {
  protected readonly methods = PAYMENT_METHODS;
}
