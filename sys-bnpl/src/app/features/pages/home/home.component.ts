import { Component } from '@angular/core';
import { QuestionsGenericComponent } from '@shared/components-generic/questions-generic/questions-generic.component';
import { HeroComponent } from './hero/hero.component';
import { QUESTIONS } from './home.variable';
import { HowItWorksComponent } from './how-it-works/how-it-works.component';
import { PaymentMethodsComponent } from './payment-methods/payment-methods.component';

/** Página de inicio, para los clientes. */
@Component({
  selector: 'app-home',
  imports: [QuestionsGenericComponent, HeroComponent, HowItWorksComponent, PaymentMethodsComponent],
  templateUrl: './home.component.html',
  host: { class: 'landing' },
})
export class HomeComponent {
  protected readonly questions = QUESTIONS;
}
