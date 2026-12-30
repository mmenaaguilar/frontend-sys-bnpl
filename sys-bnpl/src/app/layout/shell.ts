import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './header';

/** Marco de las páginas de sys-bnpl. */
@Component({
  selector: 'app-shell',
  imports: [Header, RouterOutlet],
  template: `
    <app-header />
    <main><router-outlet /></main>
  `,
  styles: `
    main {
      max-width: var(--page);
      margin: 0 auto;
      padding: clamp(1.5rem, 5vw, 3.5rem) 1rem;
    }
  `,
})
export class Shell {}
