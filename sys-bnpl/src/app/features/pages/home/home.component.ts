import { Component } from '@angular/core';
import { FaqComponent } from './faq/faq.component';
import { ForCustomersComponent } from './for-customers/for-customers.component';
import { ForStoresComponent } from './for-stores/for-stores.component';
import { HeroComponent } from './hero/hero.component';
import { IntegrationComponent } from './integration/integration.component';
import { PaymentMethodsComponent } from './payment-methods/payment-methods.component';
import { SalePathComponent } from './sale-path/sale-path.component';

/** Página de inicio: primero invita al cliente y después a las tiendas. */
@Component({
  selector: 'app-home',
  imports: [
    HeroComponent,
    PaymentMethodsComponent,
    SalePathComponent,
    IntegrationComponent,
    ForCustomersComponent,
    ForStoresComponent,
    FaqComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {}
