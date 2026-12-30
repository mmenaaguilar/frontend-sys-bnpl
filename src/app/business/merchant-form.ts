import { Component, input, output } from '@angular/core';
import type { MerchantSettings } from '../core/api/api.models';

/** Nombre y direcciones de una tienda, nueva o ya registrada. */
@Component({
  selector: 'app-merchant-form',
  template: `
    <form (submit)="submit($event, name.value, origins.value, webhook.value)">
      <label for="name">Nombre de la tienda</label>
      <input #name id="name" maxlength="60" required [value]="settings()?.name ?? ''" />

      <label for="origins">Sitios de retorno</label>
      <textarea
        #origins
        id="origins"
        rows="3"
        required
        aria-describedby="origins-help"
        placeholder="https://mitienda.pe"
        [value]="settings()?.returnOrigins?.join('\\n') ?? ''"
      ></textarea>
      <p id="origins-help">
        Uno por línea, hasta 5. Solo devolveremos a tus clientes a estos sitios.
      </p>

      <label for="webhook">Dirección de avisos</label>
      <input
        #webhook
        id="webhook"
        type="url"
        maxlength="500"
        required
        aria-describedby="webhook-help"
        placeholder="https://mitienda.pe/avisos"
        [value]="settings()?.webhookUrl ?? ''"
      />
      <p id="webhook-help">Aquí te avisamos cuando una compra se aprueba o se anula.</p>

      <button class="button" [disabled]="isSending()">{{ action() }}</button>
    </form>
  `,
  styles: `
    form {
      display: grid;
      gap: 0.5rem;
      max-width: 34rem;
    }

    label {
      margin-top: 0.5rem;
      font-weight: 600;
    }

    input,
    textarea {
      width: 100%;
      min-height: 3rem;
      padding: 0.75rem 1rem;
      border: 1px solid var(--ink-soft);
      border-radius: 10px;
      font: inherit;
      color: var(--ink);
      background: var(--surface);
    }

    p {
      color: var(--ink-soft);
    }

    .button {
      margin-top: 0.5rem;
      justify-self: start;
    }
  `,
})
export class MerchantForm {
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
