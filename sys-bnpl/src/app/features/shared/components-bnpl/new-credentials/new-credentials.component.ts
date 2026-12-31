import { Component, computed, input, signal } from '@angular/core';
import type { MerchantCredentials } from '@core/models/merchant.model';

/** Claves recién creadas, con un botón para copiarlas. */
@Component({
  selector: 'app-new-credentials',
  templateUrl: './new-credentials.component.html',
  styleUrl: './new-credentials.component.css',
})
export class NewCredentialsComponent {
  readonly credentials = input.required<MerchantCredentials>();
  protected readonly result = signal('');
  protected readonly items = computed(() => {
    const { key, webhookSecret } = this.credentials();
    return [
      { label: 'Clave secreta', value: key },
      { label: 'Clave de firma', value: webhookSecret },
    ].filter((item): item is { label: string; value: string } => Boolean(item.value));
  });

  protected async copy(label: string, value: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      this.result.set(`${label} copiada.`);
    } catch {
      this.result.set('No se pudo copiar. Selecciónala y cópiala a mano.');
    }
  }
}
