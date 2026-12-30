import { Component } from '@angular/core';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { PURCHASE_STEPS } from '../home.variable';

/** Los pasos de una compra. */
@Component({
  selector: 'app-how-it-works',
  imports: [RevealDirective],
  templateUrl: './how-it-works.component.html',
  styleUrl: './how-it-works.component.css',
})
export class HowItWorksComponent {
  protected readonly steps = PURCHASE_STEPS;
}
