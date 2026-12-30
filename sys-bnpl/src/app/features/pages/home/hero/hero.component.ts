import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RULES } from '../home.variable';
import { ProductWindowComponent } from './product-window/product-window.component';

/** Portada: la propuesta para las tiendas y su panel recibiendo una venta. */
@Component({
  selector: 'app-hero',
  imports: [ProductWindowComponent, RouterLink],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent {
  protected readonly rules = RULES;
}
