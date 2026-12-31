import { Component, effect, input, output } from '@angular/core';

/** Tiempo a la vista. Un error dura más, para que dé tiempo de leerlo. */
const VISIBLE_MS = { success: 5_000, danger: 8_000 };

/** Mensaje flotante, arriba a la derecha. Se cierra solo. */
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
    const message = this.message();
    if (message) this.timer = setTimeout(() => this.closed.emit(), VISIBLE_MS[message.type]);
  }
}
