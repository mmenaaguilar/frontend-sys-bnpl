import { Component } from '@angular/core';
import { ClosingComponent } from './closing/closing.component';
import { ControlComponent } from './control/control.component';
import { FaqComponent } from './faq/faq.component';
import { ForCustomersComponent } from './for-customers/for-customers.component';
import { HeroComponent } from './hero/hero.component';
import { IntegrationComponent } from './integration/integration.component';
import { PaymentMethodsComponent } from './payment-methods/payment-methods.component';
import { PricingComponent } from './pricing/pricing.component';
import { SalePathComponent } from './sale-path/sale-path.component';

/** Página de inicio: ofrece sys-bnpl a las tiendas y explica qué gana su cliente. */
@Component({
  selector: 'app-home',
  imports: [
    HeroComponent,
    PaymentMethodsComponent,
    SalePathComponent,
    IntegrationComponent,
    ControlComponent,
    PricingComponent,
    ForCustomersComponent,
    FaqComponent,
    ClosingComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {}
