import { Component, input, output } from '@angular/core';
import type { MerchantSettings } from '@core/models/merchant.model';

/** Nombre y direcciones de una tienda, nueva o ya registrada. */
@Component({
  selector: 'app-merchant-form',
  templateUrl: './merchant-form.component.html',
  styleUrl: '../../styles/form.css',
})
export class MerchantFormComponent {
  readonly settings = input<MerchantSettings>();
  readonly action = input.required<string>();
  readonly isSending = input(false);
  readonly send = output<MerchantSettings>();

  protected submit(event: Event, name: string, origins: string, webhookUrl: string): void {
    event.preventDefault();
    if (this.isSending()) return;
    this.send.emit({
      name,
      returnOrigins: origins.split(/\s+/).filter(Boolean),
      webhookUrl: webhookUrl.trim(),
    });
  }
}
