import { Component, signal } from '@angular/core';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { ORDER_NOTICE, ORDER_REQUEST } from '../stores.variable';

/** Lo que envía la tienda y lo que recibe, con su formato real. */
@Component({
  selector: 'app-integration',
  imports: [RevealDirective],
  templateUrl: './integration.component.html',
  styleUrl: './integration.component.css',
})
export class IntegrationComponent {
  protected readonly request = ORDER_REQUEST;
  protected readonly notice = ORDER_NOTICE;
  protected readonly result = signal('');

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.request);
      this.result.set('Copiado.');
    } catch {
      this.result.set('No se pudo copiar. Selecciónalo y cópialo a mano.');
    }
  }
}
