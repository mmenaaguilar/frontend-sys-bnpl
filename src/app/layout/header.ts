import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../core/api/api-error';
import { Session } from '../core/session/session';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  template: `
    <header>
      <a class="brand" routerLink="/">
        <img src="favicon.svg" alt="" width="32" height="32" />
        sys-bnpl
      </a>
      @if (session.account(); as account) {
        <nav aria-label="Cuenta">
          <span>{{ account.name ?? account.email }}</span>
          @if (session.customer()) {
            <a routerLink="/credits">Mis compras</a>
            @if (session.managesStores()) {
              <a routerLink="/business">Mis tiendas</a>
            } @else {
              <a routerLink="/business/register">Registrarme como dueño</a>
            }
            <a routerLink="/account">Mi cuenta</a>
          }
          @if (session.admin()) {
            <a routerLink="/admin">Gestión</a>
          }
          <button type="button" (click)="signOut()">Salir</button>
        </nav>
      } @else {
        <p>Dinero de prueba</p>
      }
      @if (problem()) {
        <p role="alert">{{ problem() }}</p>
      }
    </header>
  `,
  styles: `
    header,
    nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem 1.25rem;
    }

    header {
      justify-content: space-between;
      max-width: var(--page);
      margin: 0 auto;
      padding: 1rem;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--ink);
      text-decoration: none;
    }

    nav,
    p {
      font-size: 0.9375rem;
      color: var(--ink-soft);
    }

    button {
      padding: 0;
      border: 0;
      font: inherit;
      color: var(--brand);
      text-decoration: underline;
      background: none;
      cursor: pointer;
    }
  `,
})
export class Header {
  protected readonly session = inject(Session);
  protected readonly problem = signal('');
  private readonly router = inject(Router);

  constructor() {
    void this.session.load();
  }

  protected async signOut(): Promise<void> {
    this.problem.set('');
    try {
      await this.session.signOut();
      await this.router.navigateByUrl('/login');
    } catch (error) {
      this.problem.set(errorMessage(error));
    }
  }
}
