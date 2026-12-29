import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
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
      @if (session.customer(); as customer) {
        <nav aria-label="Cuenta">
          <span>{{ customer.name }}</span>
          <a routerLink="/credits">Mis compras</a>
          <button type="button" (click)="signOut()">Salir</button>
        </nav>
      } @else {
        <p>Dinero de prueba</p>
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
  private readonly router = inject(Router);

  protected signOut(): void {
    this.session.signOut();
    void this.router.navigateByUrl('/login');
  }
}
