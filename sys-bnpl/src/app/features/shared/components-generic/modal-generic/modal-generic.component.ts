import {
  afterNextRender,
  Component,
  DestroyRef,
  type ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

/**
 * Ventana sobre la página, con título, X y botones. El contenido lo pone quien la usa,
 * que también decide cuándo quitarla.
 */
@Component({
  selector: 'app-modal-generic',
  templateUrl: './modal-generic.component.html',
  styleUrl: './modal-generic.component.css',
})
export class ModalGenericComponent {
  readonly title = input.required<string>();
  /** Texto del botón principal. Sin él, no aparece. */
  readonly accept = input<string>();
  /** Texto del otro botón. */
  readonly cancel = input('Cerrar');
  /** `id` del formulario que envía el botón principal, si el contenido tiene uno. */
  readonly form = input<string>();
  readonly isSending = input(false);
  /** Aviso de una acción delicada: pequeño, centrado, con ícono y botón rojo. */
  readonly isAlert = input(false);
  /** Si es falso, no hay X ni sirve Escape. */
  readonly isClosable = input(true);
  /** Pulsó el botón principal. Con `form` no avisa: envía el formulario. */
  readonly accepted = output();
  readonly cancelled = output();
  /** Pidió cerrar con la X o con Escape. */
  readonly dismissed = output();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    const opener = document.activeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      dialog.showModal();
      destroyRef.onDestroy(() => {
        dialog.close();
        if (opener instanceof HTMLElement) opener.focus();
      });
    });
  }

  protected confirm(): void {
    if (!this.form()) this.accepted.emit();
  }

  protected dismiss(event: Event): void {
    event.preventDefault();
    if (this.isClosable()) this.dismissed.emit();
  }

  /** El navegador puede cerrarla por su cuenta. Vuelve a abrirse para no perder lo escrito. */
  protected reopen(event: Event): void {
    this.dialog().nativeElement.showModal();
    this.dismiss(event);
  }
}
