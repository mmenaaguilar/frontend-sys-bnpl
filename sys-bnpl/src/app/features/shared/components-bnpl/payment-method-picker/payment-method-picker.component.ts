import { Component, input, model } from '@angular/core';
import { PAYMENT_METHODS } from './payment-method-picker.variable';

/** Elige con qué pagar. Con un solo medio no hay nada que elegir. */
@Component({
  selector: 'app-payment-method-picker',
  templateUrl: './payment-method-picker.component.html',
  styleUrl: './payment-method-picker.component.css',
})
export class PaymentMethodPickerComponent {
  readonly methods = input.required<readonly string[]>();
  readonly selected = model.required<string>();

  protected labelOf(method: string) {
    return PAYMENT_METHODS[method] ?? { name: method, detail: '' };
  }
}
