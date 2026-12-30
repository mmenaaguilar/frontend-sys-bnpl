import { DestroyRef, Directive, ElementRef, inject, output, signal } from '@angular/core';
import { prefersStillness } from '@core/utils/motion';

/** Muestra el elemento con un movimiento la primera vez que entra en pantalla. */
@Directive({
  selector: '[appReveal]',
  host: { class: 'reveal', '[class.revealed]': 'isRevealed()' },
})
export class RevealDirective {
  /** Avisa que entró en pantalla. No avisa si se muestra quieto. */
  readonly appeared = output();
  protected readonly isRevealed = signal(false);

  constructor() {
    if (prefersStillness() || typeof IntersectionObserver !== 'function') {
      this.isRevealed.set(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        this.isRevealed.set(true);
        this.appeared.emit();
        observer.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }
}
