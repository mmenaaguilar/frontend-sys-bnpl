import { Component, input, output } from '@angular/core';
import { NoticeGenericComponent } from '../notice-generic/notice-generic.component';

/** Pregunta antes de una acción delicada. */
@Component({
  selector: 'app-confirm-generic',
  imports: [NoticeGenericComponent],
  templateUrl: './confirm-generic.component.html',
  styleUrl: './confirm-generic.component.css',
})
export class ConfirmGenericComponent {
  /** Qué pasa si acepta. */
  readonly warning = input.required<string>();
  readonly accept = input.required<string>();
  readonly reject = input.required<string>();
  readonly isSending = input(false);
  readonly accepted = output<void>();
  readonly rejected = output<void>();
}
