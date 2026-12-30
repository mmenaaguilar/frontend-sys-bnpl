import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { PricingComponent } from './pricing/pricing.component';
import { ProductWindowComponent } from './product-window/product-window.component';

/** Portada: la propuesta para las tiendas y su panel recibiendo una venta. */
@Component({
  selector: 'app-store-hero',
  imports: [PricingComponent, ProductWindowComponent, RevealDirective, RouterLink],
  templateUrl: './store-hero.component.html',
  styleUrl: './store-hero.component.css',
})
export class StoreHeroComponent {}
