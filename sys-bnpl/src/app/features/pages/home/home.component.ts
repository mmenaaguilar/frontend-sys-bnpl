import { Component } from '@angular/core';
import { CostComponent } from './cost/cost.component';
import { CreditLimitComponent } from './credit-limit/credit-limit.component';
import { FaqComponent } from './faq/faq.component';
import { ForStoresComponent } from './for-stores/for-stores.component';
import { HeroComponent } from './hero/hero.component';
import { HowItWorksComponent } from './how-it-works/how-it-works.component';

/** Página de inicio: explica sys-bnpl a clientes y a tiendas. */
@Component({
  selector: 'app-home',
  imports: [
    HeroComponent,
    HowItWorksComponent,
    CostComponent,
    CreditLimitComponent,
    ForStoresComponent,
    FaqComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {}
