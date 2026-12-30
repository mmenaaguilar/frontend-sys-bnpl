import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { SessionService } from '@core/services/session.service';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { EXAMPLE } from '../home.variable';

/** Portada: invita al cliente a comprar en cuotas, con una compra de ejemplo. */
@Component({
  selector: 'app-hero',
  imports: [MoneyPipe, RevealDirective, RouterLink],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent {
  protected readonly session = inject(SessionService);
  protected readonly example = EXAMPLE;
}
