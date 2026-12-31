import {
  booleanAttribute,
  Component,
  effect,
  type ElementRef,
  input,
  output,
  viewChildren,
} from '@angular/core';
import type { FormField, FormValues } from '@core/models/form-field.model';

/** Formulario que se arma con la lista de sus campos. */
@Component({
  selector: 'app-form-generic',
  templateUrl: './form-generic.component.html',
  styleUrl: './form-generic.component.css',
})
export class FormGenericComponent {
  readonly fields = input.required<readonly FormField[]>();
  /** Texto del botón. Sin él no hay botón: lo envía otro, como el de un modal, con `formId`. */
  readonly action = input<string>();
  readonly formId = input<string>();
  readonly isSending = input(false);
  /** Pone el cursor en el primer campo al abrirse. */
  readonly hasFocus = input(false, { transform: booleanAttribute });
  /** El botón ocupa todo el ancho. */
  readonly isWide = input(false, { transform: booleanAttribute });
  readonly send = output<FormValues>();
  private readonly controls =
    viewChildren<ElementRef<HTMLInputElement | HTMLTextAreaElement>>('control');

  constructor() {
    effect(() => {
      if (this.hasFocus()) this.controls().at(0)?.nativeElement.focus();
    });
  }

  values(): FormValues {
    return Object.fromEntries(
      this.controls().map(({ nativeElement }) => [nativeElement.id, nativeElement.value]),
    );
  }

  clear(): void {
    for (const { nativeElement } of this.controls()) nativeElement.value = '';
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.isSending()) this.send.emit(this.values());
  }
}
