import { Component, input, model } from '@angular/core';
import { CARD_LOGO, type PaymentMethod, PAYMENT_METHODS } from './payment-method-picker.variable';

/** Elige con qué pagar. Con un solo medio no hay nada que elegir. */
@Component({
  selector: 'app-payment-method-picker',
  templateUrl: './payment-method-picker.component.html',
  styleUrl: './payment-method-picker.component.css',
})
export class PaymentMethodPickerComponent {
  readonly methods = input.required<readonly string[]>();
  readonly selected = model.required<string>();

  protected dataOf(method: string): PaymentMethod {
    return PAYMENT_METHODS[method] ?? { name: method, detail: '', logo: CARD_LOGO };
  }
}
