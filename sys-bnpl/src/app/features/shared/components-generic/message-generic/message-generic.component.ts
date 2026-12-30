import { Component, effect, input, output } from '@angular/core';

const VISIBLE_MS = 5_000;

/** Mensaje flotante, arriba a la derecha. Si algo salió bien se cierra solo; un error espera a que lo cierren. */
@Component({
  selector: 'app-message-generic',
  templateUrl: './message-generic.component.html',
  styleUrl: './message-generic.component.css',
  host: { 'aria-live': 'polite', '(mouseenter)': 'hold()', '(mouseleave)': 'closeLater()' },
})
export class MessageGenericComponent {
  readonly message = input<{ readonly type: 'success' | 'danger'; readonly text: string }>();
  readonly closed = output();
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect((onCleanup) => {
      this.closeLater();
      onCleanup(() => this.hold());
    });
  }

  /** Con el mouse encima no se cierra, para leerlo con calma. */
  protected hold(): void {
    clearTimeout(this.timer);
  }

  protected closeLater(): void {
    this.hold();
    if (this.message()?.type === 'success') {
      this.timer = setTimeout(() => this.closed.emit(), VISIBLE_MS);
    }
  }
}
