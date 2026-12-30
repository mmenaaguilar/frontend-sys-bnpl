import { Component, input } from '@angular/core';
import { NoticeGenericComponent } from '../notice-generic/notice-generic.component';

/** Resultado de una acción. Se deja siempre en la página para que se anuncie al cambiar. */
@Component({
  selector: 'app-feedback-generic',
  imports: [NoticeGenericComponent],
  templateUrl: './feedback-generic.component.html',
  styleUrl: './feedback-generic.component.css',
  host: { 'aria-live': 'polite' },
})
export class FeedbackGenericComponent {
  readonly notice = input('');
  readonly problem = input('');
}
