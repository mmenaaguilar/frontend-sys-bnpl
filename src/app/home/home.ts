import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <h1>Compra hoy y paga en 4 cuotas, sin tarjeta de crédito.</h1>
    <p>
      Elige sys-bnpl al pagar en una tienda afiliada y te traeremos aquí para confirmar tu compra.
    </p>
    <ol>
      <li><strong>Hoy</strong>Pagas la primera cuota y la tienda prepara tu pedido.</li>
      <li><strong>En 15 días</strong>Segunda cuota.</li>
      <li><strong>En 30 días</strong>Tercera cuota.</li>
      <li><strong>En 45 días</strong>Última cuota.</li>
    </ol>
    <p>
      ¿Tienes una tienda? <a routerLink="/business">Regístrate como dueño</a> y ofrece pagar en
      cuotas.
    </p>
  `,
  styles: `
    :host {
      display: grid;
      gap: 1.25rem;
    }

    h1 {
      max-width: 20ch;
    }

    p {
      max-width: 55ch;
      color: var(--ink-soft);
    }

    ol {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
      gap: 1rem;
      margin: 1.5rem 0 0;
      padding: 0;
      list-style: none;
    }

    li {
      padding-top: 1rem;
      border-top: 6px solid var(--line);
      color: var(--ink-soft);
    }

    li:first-child {
      border-color: var(--brand);
    }

    strong {
      display: block;
      color: var(--ink);
    }
  `,
})
export class Home {}
