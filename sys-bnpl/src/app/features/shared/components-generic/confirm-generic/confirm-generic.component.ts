import { Component, input, output } from '@angular/core';
import { ModalGenericComponent } from '../modal-generic/modal-generic.component';

/**
 * Ventana que pregunta antes de una acción delicada. El contenido explica qué pasa si acepta.
 * Quien la usa decide cuándo quitarla.
 */
@Component({
  selector: 'app-confirm-generic',
  imports: [ModalGenericComponent],
  templateUrl: './confirm-generic.component.html',
  styleUrl: './confirm-generic.component.css',
})
export class ConfirmGenericComponent {
  /** La pregunta. */
  readonly title = input.required<string>();
  /** Texto del botón que confirma. */
  readonly accept = input.required<string>();
  readonly isSending = input(false);
  readonly accepted = output();
  /** Pulsó «Cancelar», la X o Escape. */
  readonly rejected = output();
}
