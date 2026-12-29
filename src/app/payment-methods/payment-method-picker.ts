import { Component, input, model } from '@angular/core';

const LABELS: Record<string, { readonly name: string; readonly detail: string }> = {
  simulated: { name: 'Pasarela simulada', detail: 'Para probar, sin tarjeta' },
  'mercado-pago': { name: 'Mercado Pago', detail: 'Tarjeta o cuenta de Mercado Pago' },
  stripe: { name: 'Stripe', detail: 'Tarjeta de crédito o débito' },
  paypal: { name: 'PayPal', detail: 'Se cobra en dólares' },
};

/** Elige con qué pagar. Con un solo medio no hay nada que elegir. */
@Component({
  selector: 'app-payment-method-picker',
  template: `
    @if (methods().length > 1) {
      <fieldset>
        <legend>¿Con qué quieres pagar?</legend>
        @for (method of methods(); track method) {
          <label>
            <input
              type="radio"
              name="payment-method"
              [value]="method"
              [checked]="method === selected()"
              (change)="selected.set(method)"
            />
            <span>
              <strong>{{ labelOf(method).name }}</strong>
              <small>{{ labelOf(method).detail }}</small>
            </span>
          </label>
        }
      </fieldset>
    }
  `,
  styleUrl: './payment-method-picker.css',
})
export class PaymentMethodPicker {
  readonly methods = input.required<readonly string[]>();
  readonly selected = model.required<string>();

  protected labelOf(method: string) {
    return LABELS[method] ?? { name: method, detail: '' };
  }
}
