import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h1>No encontramos esta página</h1>
    <p>Revisa el enlace o vuelve a la tienda e inténtalo otra vez.</p>
    <a class="button" routerLink="/">Ir al inicio</a>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: 1.25rem;
    }
  `,
})
export class NotFound {}
