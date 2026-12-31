import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { ProductWindowComponent } from './product-window/product-window.component';
import { SaleSimulatorComponent } from './sale-simulator/sale-simulator.component';

/** Portada: la propuesta para las tiendas, cuánto reciben y su panel. */
@Component({
  selector: 'app-store-hero',
  imports: [ProductWindowComponent, RevealDirective, RouterLink, SaleSimulatorComponent],
  templateUrl: './store-hero.component.html',
  styleUrl: './store-hero.component.css',
})
export class StoreHeroComponent {}
