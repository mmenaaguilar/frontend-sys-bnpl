import { Component, input, output } from '@angular/core';
import type { Company } from '../core/api/api.models';

/** Datos de la empresa que vende. */
@Component({
  selector: 'app-company-form',
  template: `
    <form (submit)="submit($event, ruc.value, legalName.value, address.value, phone.value)">
      <label for="ruc">RUC</label>
      <input
        #ruc
        id="ruc"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        pattern="\\d{11}"
        title="11 números"
        maxlength="11"
        required
        [readonly]="isApproved()"
        [value]="company()?.ruc ?? ''"
      />

      <label for="legal-name">Razón social</label>
      <input
        #legalName
        id="legal-name"
        autocomplete="organization"
        maxlength="120"
        required
        aria-describedby="legal-name-help"
        [readonly]="isApproved()"
        [value]="company()?.legalName ?? ''"
      />
      <p id="legal-name-help">
        {{
          isApproved()
            ? 'El RUC y la razón social ya no cambian: los revisamos al aprobar la tienda.'
            : 'El nombre con el que tu empresa figura en la SUNAT.'
        }}
      </p>

      <label for="address">Dirección fiscal</label>
      <input
        #address
        id="address"
        autocomplete="street-address"
        maxlength="200"
        required
        [value]="company()?.address ?? ''"
      />

      <label for="phone">Teléfono</label>
      <input
        #phone
        id="phone"
        type="tel"
        autocomplete="tel"
        maxlength="20"
        required
        [value]="company()?.phone ?? ''"
      />

      <button class="button" [disabled]="isSending()">{{ action() }}</button>
    </form>
  `,
  styleUrl: './form.css',
})
export class CompanyForm {
  readonly company = input<Company>();
  readonly action = input.required<string>();
  readonly isApproved = input(false);
  readonly isSending = input(false);
  readonly send = output<Company>();

  protected submit(
    event: Event,
    ruc: string,
    legalName: string,
    address: string,
    phone: string,
  ): void {
    event.preventDefault();
    if (!this.isSending()) this.send.emit({ ruc: ruc.trim(), legalName, address, phone });
  }
}
