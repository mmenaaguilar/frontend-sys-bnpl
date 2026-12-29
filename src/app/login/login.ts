import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { type Customer, DEMO_CUSTOMERS, Session } from '../core/session/session';

@Component({
  selector: 'app-login',
  template: `
    <h1>¿Quién compra?</h1>
    <p>Elige un cliente de prueba. El inicio de sesión real todavía no existe.</p>
    <ul>
      @for (customer of customers; track customer.id) {
        <li>
          <button type="button" (click)="choose(customer)">{{ customer.name }}</button>
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: grid;
      gap: 1rem;
      max-width: 28rem;
      margin: 0 auto;
    }

    p {
      color: var(--ink-soft);
    }

    ul {
      display: grid;
      gap: 0.75rem;
      margin: 0.5rem 0 0;
      padding: 0;
      list-style: none;
    }

    button {
      width: 100%;
      min-height: 3.5rem;
      padding: 0 1.25rem;
      border: 1px solid var(--line);
      border-radius: 10px;
      font: inherit;
      font-weight: 600;
      text-align: left;
      color: var(--ink);
      background: var(--surface);
      cursor: pointer;
    }

    button:hover {
      border-color: var(--brand);
    }
  `,
})
export class Login {
  /** Página de esta aplicación a la que se quería entrar. */
  readonly returnTo = input<string>();
  protected readonly customers = DEMO_CUSTOMERS;
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected choose(customer: Customer): void {
    this.session.signIn(customer);
    const target = this.returnTo();
    void this.router.navigateByUrl(target?.startsWith('/') ? target : '/credits');
  }
}
