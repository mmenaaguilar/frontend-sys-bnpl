import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  template: `
    <header>
      <a routerLink="/">
        <img src="favicon.svg" alt="" width="32" height="32" />
        sys-bnpl
      </a>
      <p>Dinero de prueba</p>
    </header>
  `,
  styles: `
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: var(--page);
      margin: 0 auto;
      padding: 1rem;
    }

    a {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--ink);
      text-decoration: none;
    }

    p {
      font-size: 0.875rem;
      color: var(--ink-soft);
    }
  `,
})
export class Header {}
