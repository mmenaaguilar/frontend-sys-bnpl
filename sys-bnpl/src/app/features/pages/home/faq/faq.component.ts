import { Component } from '@angular/core';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { QUESTIONS } from '../home.variable';

/** Preguntas frecuentes. */
@Component({
  selector: 'app-faq',
  imports: [RevealDirective],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.css',
})
export class FaqComponent {
  protected readonly questions = QUESTIONS;
}
