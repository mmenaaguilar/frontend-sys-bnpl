import { Component, input, output } from '@angular/core';

/** Tacho de basura para quitar un elemento de una lista. */
@Component({
  selector: 'app-remove-generic',
  templateUrl: './remove-generic.component.html',
  styleUrl: './remove-generic.component.css',
})
export class RemoveGenericComponent {
  /** Lo que se lee al pasar el mouse. */
  readonly hint = input.required<string>();
  /** Qué quita exactamente, para un lector de pantalla. */
  readonly label = input.required<string>();
  readonly isSending = input(false);
  readonly removed = output();
}
