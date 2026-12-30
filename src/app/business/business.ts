import { Component, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/api/api-error';
import type { MerchantCredentials, MerchantSettings } from '../core/api/api.models';
import { BnplApi } from '../core/api/bnpl-api';
import { MerchantForm } from './merchant-form';
import { MERCHANT_STATUS } from './merchant-status';
import { NewCredentials } from './new-credentials';

/** Tiendas de quien inició sesión y registro de una nueva. */
@Component({
  selector: 'app-business',
  imports: [MerchantForm, NewCredentials, RouterLink],
  template: `
    <h1>Mis tiendas</h1>
    @if (created(); as credentials) {
      <p class="notice success" role="status">
        Tienda registrada. Podrá vender cuando la aprobemos.
      </p>
      <app-new-credentials [credentials]="credentials" />
    }
    @if (merchants.error(); as error) {
      <p class="notice danger" role="alert">{{ errorMessage(error) }}</p>
      <button class="button" type="button" (click)="merchants.reload()">Reintentar</button>
    } @else if (merchants.value(); as list) {
      <ul>
        @for (merchant of list; track merchant.id) {
          <li class="card">
            <a [routerLink]="['/business', merchant.id]">{{ merchant.name }}</a>
            <strong>{{ labels[merchant.status] }}</strong>
          </li>
        } @empty {
          <li>Aún no tienes tiendas. Registra la primera para ofrecer pagos en cuotas.</li>
        }
      </ul>
      @if (isOpen()) {
        <section class="card">
          <h2>Registrar una tienda</h2>
          <app-merchant-form
            action="Registrar tienda"
            [isSending]="isSending()"
            (send)="register($event)"
          />
          @if (problem()) {
            <p class="notice danger" role="alert">{{ problem() }}</p>
          }
        </section>
      } @else {
        <button class="button" type="button" (click)="open()">Registrar una tienda</button>
      }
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

    ul,
    section,
    app-new-credentials {
      width: 100%;
    }

    ul {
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

    a {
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
  protected readonly isOpen = signal(false);
  protected readonly isSending = signal(false);
  protected readonly created = signal<MerchantCredentials | undefined>(undefined);
  protected readonly problem = signal('');
  protected readonly labels = MERCHANT_STATUS;
  protected readonly errorMessage = errorMessage;

  protected open(): void {
    this.created.set(undefined);
    this.problem.set('');
    this.isOpen.set(true);
  }

  protected async register(settings: MerchantSettings): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.problem.set('');
    try {
      const { merchant, ...credentials } = await this.api.registerMerchant(settings);
      this.created.set(credentials);
      this.isOpen.set(false);
      this.merchants.update((list) => [...(list ?? []), merchant]);
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
