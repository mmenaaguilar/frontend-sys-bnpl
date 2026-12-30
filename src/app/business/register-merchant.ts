import { Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/api/api-error';
import type { Company, MerchantCredentials, MerchantSettings } from '../core/api/api.models';
import { BnplApi } from '../core/api/bnpl-api';
import { Session } from '../core/session/session';
import { CompanyForm } from './company-form';
import { MerchantForm } from './merchant-form';
import { NewCredentials } from './new-credentials';

/** Registro de una tienda. Con la primera, un cliente pasa a ser dueño. */
@Component({
  selector: 'app-register-merchant',
  imports: [CompanyForm, MerchantForm, NewCredentials, RouterLink],
  template: `
    <h1>{{ isFirst ? 'Regístrate como dueño' : 'Registrar una tienda' }}</h1>
    @if (created(); as result) {
      <p class="notice success" role="status">
        Tienda registrada. Podrá vender cuando la aprobemos.
      </p>
      <app-new-credentials [credentials]="result" />
      <a class="button" [routerLink]="['/business', result.id]">Ir a mi tienda</a>
    } @else if (previous.isLoading()) {
      <p role="status">Cargando…</p>
    } @else {
      @if (isFirst) {
        <p>Seguirás comprando con esta misma cuenta.</p>
      }
      <section class="card" [hidden]="company()">
        <h2>1 de 2: tu empresa</h2>
        <app-company-form action="Continuar" [company]="known()" (send)="company.set($event)" />
      </section>
      @if (company()) {
        <section class="card">
          <h2>2 de 2: tu tienda</h2>
          <app-merchant-form
            action="Registrar tienda"
            [isSending]="isSending()"
            (send)="register($event)"
          />
          @if (problem()) {
            <p class="notice danger" role="alert">{{ problem() }}</p>
          }
          <button class="button secondary" type="button" (click)="company.set(undefined)">
            Corregir los datos de la empresa
          </button>
        </section>
      }
    }
  `,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: 1.5rem;
    }

    section,
    app-new-credentials {
      width: 100%;
    }

    section[hidden] {
      display: none;
    }

    .button {
      justify-self: start;
    }
  `,
})
export class RegisterMerchant {
  private readonly api = inject(BnplApi);
  private readonly session = inject(Session);
  protected readonly isFirst = !this.session.managesStores();
  /** Sus otras tiendas sirven para no volver a pedir la empresa. */
  protected readonly previous = resource({
    loader: async () => (this.isFirst ? [] : this.api.getMerchants().catch(() => [])),
  });
  protected readonly known = computed(
    () =>
      this.previous.value()?.find(({ access, company }) => access === 'owner' && company)?.company,
  );
  protected readonly company = signal<Company | undefined>(undefined);
  protected readonly created = signal<(MerchantCredentials & { id: string }) | undefined>(
    undefined,
  );
  protected readonly isSending = signal(false);
  protected readonly problem = signal('');

  protected async register(settings: MerchantSettings): Promise<void> {
    const company = this.company();
    if (this.isSending() || !company) return;
    this.isSending.set(true);
    this.problem.set('');
    try {
      const { merchant, ...credentials } = await this.api.registerMerchant({
        ...settings,
        company,
      });
      this.created.set({ ...credentials, id: merchant.id });
      await this.session.refresh();
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
