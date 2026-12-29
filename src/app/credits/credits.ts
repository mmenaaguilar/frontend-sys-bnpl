import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/api/api-error';
import type { CreditStatus } from '../core/api/api.models';
import { BnplApi } from '../core/api/bnpl-api';
import { MoneyPipe } from '../core/format/money.pipe';
import { ProfileSummary } from './profile-summary';

const LABELS: Record<CreditStatus, string> = {
  pending: 'Sin iniciar',
  active: 'Al día',
  overdue: 'Atrasada',
  paid: 'Pagada',
  'written-off': 'Deuda pendiente',
  returned: 'Devuelta',
  cancelled: 'Anulada',
};

@Component({
  selector: 'app-credits',
  imports: [MoneyPipe, ProfileSummary, RouterLink],
  template: `
    <h1>Mis compras</h1>
    @if (profile.error()) {
      <p class="notice danger" role="alert">
        No pudimos mostrar tus puntos. Actualiza la página para intentarlo otra vez.
      </p>
    } @else if (profile.value(); as summary) {
      <app-profile-summary
        [profile]="summary"
        [credits]="credits.error() ? [] : (credits.value() ?? [])"
      />
    }
    @if (credits.error(); as error) {
      <p class="notice danger" role="alert">{{ errorMessage(error) }}</p>
      <button class="button" type="button" (click)="credits.reload()">Reintentar</button>
    } @else if (credits.value(); as list) {
      <ul>
        @for (credit of list; track credit.id) {
          <li class="card">
            <a [routerLink]="['/credits', credit.id]">{{ credit.description }}</a>
            <span>{{ credit.merchantName }}</span>
            <strong [class.late]="credit.overdueBalance.cents > 0">
              {{ labels[credit.status] }}
            </strong>
            <span>
              Falta pagar {{ credit.outstandingBalance | money }} de {{ credit.total | money }}
            </span>
          </li>
        } @empty {
          <li>Aún no tienes compras. Elige sys-bnpl al pagar en una tienda afiliada.</li>
        }
      </ul>
    } @else {
      <p role="status">Cargando tus compras…</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: 1.5rem;
    }

    ul {
      display: grid;
      gap: 1rem;
      width: 100%;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .card {
      gap: 0.25rem;
      color: var(--ink-soft);
    }

    a {
      font-size: 1.125rem;
      font-weight: 600;
    }

    strong {
      color: var(--ink);
    }

    .late {
      color: var(--danger);
    }
  `,
})
export class Credits {
  private readonly api = inject(BnplApi);
  protected readonly credits = resource({ loader: () => this.api.getCredits() });
  protected readonly profile = resource({ loader: () => this.api.getCreditProfile() });
  protected readonly labels = LABELS;
  protected readonly errorMessage = errorMessage;
}
