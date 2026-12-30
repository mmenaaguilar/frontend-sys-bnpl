import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/api/api-error';
import { BnplApi } from '../core/api/bnpl-api';
import { MERCHANT_STATUS } from './merchant-status';

/** Tiendas de quien inició sesión. */
@Component({
  selector: 'app-business',
  imports: [RouterLink],
  template: `
    <h1>Mis tiendas</h1>
    @if (merchants.error(); as error) {
      <p class="notice danger" role="alert">{{ errorMessage(error) }}</p>
      <button class="button" type="button" (click)="merchants.reload()">Reintentar</button>
    } @else if (merchants.value(); as list) {
      <ul>
        @for (merchant of list; track merchant.id) {
          <li class="card">
            <a [routerLink]="['/business', merchant.id]">{{ merchant.name }}</a>
            <strong>{{ labels[merchant.status] }}</strong>
            @if (merchant.access === 'collaborator') {
              <span>Eres colaborador</span>
            }
          </li>
        } @empty {
          <li>Aún no tienes tiendas.</li>
        }
      </ul>
      <a class="button" routerLink="/business/register">Registrar una tienda</a>
    } @else {
      <p role="status">Cargando tus tiendas…</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: 1.5rem;
    }

    ul {
      width: 100%;
      display: grid;
      gap: 1rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li.card {
      gap: 0.25rem;
      overflow-wrap: anywhere;
    }

    li a {
      font-size: 1.125rem;
      font-weight: 600;
    }

    .notice.danger {
      background: var(--background);
    }
  `,
})
export class Business {
  private readonly api = inject(BnplApi);
  protected readonly merchants = resource({ loader: () => this.api.getMerchants() });
  protected readonly labels = MERCHANT_STATUS;
  protected readonly errorMessage = errorMessage;
}
