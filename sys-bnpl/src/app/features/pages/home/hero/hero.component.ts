import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { EXAMPLE } from '../home.variable';

/** Portada: la propuesta y una compra de ejemplo en sus cuatro cuotas. */
@Component({
  selector: 'app-hero',
  imports: [MoneyPipe, RouterLink],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent {
  protected readonly example = EXAMPLE;
}
