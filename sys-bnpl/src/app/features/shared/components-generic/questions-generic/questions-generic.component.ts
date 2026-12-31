import { Component, input } from '@angular/core';
import { RevealDirective } from '@shared/directives/reveal.directive';

export interface Question {
  readonly question: string;
  readonly answer: string;
}

/** Preguntas frecuentes, que se abren una por una. */
@Component({
  selector: 'app-questions-generic',
  imports: [RevealDirective],
  templateUrl: './questions-generic.component.html',
  styleUrl: './questions-generic.component.css',
})
export class QuestionsGenericComponent {
  readonly questions = input.required<readonly Question[]>();
}
