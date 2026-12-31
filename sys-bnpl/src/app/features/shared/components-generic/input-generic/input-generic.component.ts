import { Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { type FormControl, ReactiveFormsModule } from '@angular/forms';
import { map, startWith, switchMap } from 'rxjs';

/** Campo de un formulario de Angular, con su etiqueta, su ayuda y su error. */
@Component({
  selector: 'app-input-generic',
  imports: [ReactiveFormsModule],
  templateUrl: './input-generic.component.html',
  styleUrl: './input-generic.component.css',
})
export class InputGenericComponent {
  readonly control = input.required<FormControl<string>>();
  readonly inputId = input.required<string>();
  readonly label = input.required<string>();
  readonly type = input<'text' | 'email' | 'tel' | 'url'>('text');
  readonly inputmode = input<'numeric'>();
  readonly autocomplete = input<string>();
  readonly maxlength = input<number>();
  readonly placeholder = input<string>();
  readonly help = input<string>();
  /** La etiqueta solo la lee un lector de pantalla. */
  readonly isLabelHidden = input(false);
  /** Qué debe corregir si lo escrito no cumple el formato. */
  readonly error = input('Revisa este dato.');
  /** Se muestra al salir del campo o al intentar enviar. */
  private readonly errors = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) =>
        control.events.pipe(
          startWith(undefined),
          map(() => (control.touched ? control.errors : null)),
        ),
      ),
    ),
  );
  protected readonly message = computed(() => {
    const errors = this.errors();
    if (!errors) return undefined;
    return errors['required'] ? 'Completa este dato.' : this.error();
  });
}
