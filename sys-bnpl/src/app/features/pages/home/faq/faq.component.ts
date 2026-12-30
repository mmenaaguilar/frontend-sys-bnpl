import { Component } from '@angular/core';
import { QUESTIONS } from '../home.variable';

/** Preguntas frecuentes. */
@Component({
  selector: 'app-faq',
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.css',
})
export class FaqComponent {
  protected readonly questions = QUESTIONS;
}
