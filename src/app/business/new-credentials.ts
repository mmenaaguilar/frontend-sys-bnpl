import { Component, computed, input, signal } from '@angular/core';
import type { MerchantCredentials } from '../core/api/api.models';

/** Claves recién creadas, con un botón para copiarlas. */
@Component({
  selector: 'app-new-credentials',
  template: `
    <section class="card" aria-labelledby="credentials-title">
      <h2 id="credentials-title">Guarda esto ahora</h2>
      <p>
        No lo volveremos a mostrar. Ponlo en el servidor de tu tienda, nunca en la página que ve el
        cliente.
      </p>
      @for (item of items(); track item.label) {
        <div>
          <strong>{{ item.label }}</strong>
          <code>{{ item.value }}</code>
          <button class="button secondary" type="button" (click)="copy(item.label, item.value)">
            Copiar {{ item.label.toLowerCase() }}
          </button>
        </div>
      }
      <p role="status">{{ result() }}</p>
    </section>
  `,
  styles: `
    div {
      display: grid;
      justify-items: start;
      gap: 0.5rem;
    }

    code {
      width: 100%;
      padding: 0.75rem;
      border-radius: 6px;
      background: var(--background);
      overflow-wrap: anywhere;
    }
  `,
})
export class NewCredentials {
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
