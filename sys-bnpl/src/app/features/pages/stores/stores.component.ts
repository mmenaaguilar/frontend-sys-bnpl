import { Component } from '@angular/core';
import { QuestionsGenericComponent } from '@shared/components-generic/questions-generic/questions-generic.component';
import { IntegrationComponent } from './integration/integration.component';
import { SalePathComponent } from './sale-path/sale-path.component';
import { StoreHeroComponent } from './store-hero/store-hero.component';
import { QUESTIONS } from './stores.variable';

/** Página que ofrece sys-bnpl a las tiendas. */
@Component({
  selector: 'app-stores',
  imports: [QuestionsGenericComponent, IntegrationComponent, SalePathComponent, StoreHeroComponent],
  templateUrl: './stores.component.html',
  host: { class: 'landing' },
})
export class StoresComponent {
  protected readonly questions = QUESTIONS;
}
