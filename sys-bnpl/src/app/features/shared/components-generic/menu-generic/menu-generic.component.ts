import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';

/** Botón que abre una lista. Se cierra al elegir algo, al pulsar fuera o con Escape. */
@Component({
  selector: 'app-menu-generic',
  templateUrl: './menu-generic.component.html',
  styleUrl: './menu-generic.component.css',
  host: {
    '(document:click)': 'closeFromOutside($event)',
    '(keydown.escape)': 'closeWithKeyboard()',
  },
})
export class MenuGenericComponent {
  /** Nombre del botón para quien no ve la pantalla. */
  readonly label = input.required<string>();
  protected readonly isOpen = signal(false);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected closeFromOutside({ target }: Event): void {
    if (!this.element.contains(target as Node)) this.isOpen.set(false);
  }

  /** Devuelve el cursor al botón, para seguir con el teclado desde ahí. */
  protected closeWithKeyboard(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.trigger().nativeElement.focus();
  }

  protected closeAfterChoice({ target }: Event): void {
    if ((target as Element).closest('a, button')) this.isOpen.set(false);
  }
}
