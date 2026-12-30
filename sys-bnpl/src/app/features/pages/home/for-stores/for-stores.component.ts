import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { PricingComponent } from './pricing/pricing.component';
import { ProductWindowComponent } from './product-window/product-window.component';

/** La propuesta para las tiendas y su panel recibiendo una venta. */
@Component({
  selector: 'app-for-stores',
  imports: [PricingComponent, ProductWindowComponent, RevealDirective, RouterLink],
  templateUrl: './for-stores.component.html',
  styleUrl: './for-stores.component.css',
})
export class ForStoresComponent {}
