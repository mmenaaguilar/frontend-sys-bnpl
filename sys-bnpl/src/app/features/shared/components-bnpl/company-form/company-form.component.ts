import { Component, input, output } from '@angular/core';
import type { Company } from '@core/models/merchant.model';

/** Datos de la empresa que vende. */
@Component({
  selector: 'app-company-form',
  templateUrl: './company-form.component.html',
  styleUrl: '../../styles/form.css',
})
export class CompanyFormComponent {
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
