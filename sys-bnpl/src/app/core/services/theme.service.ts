import { DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { prefersStillness } from '../utils/motion';

export type Theme = 'dark' | 'light';

/** Modo noche o luz. `index.html` elige el inicial antes de mostrar la página. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal<Theme>(
    this.document.documentElement.dataset['theme'] === 'dark' ? 'dark' : 'light',
  );
  readonly theme = this.current.asReadonly();

  /** Cambia de modo y lo recuerda. Si el navegador no permite guardar, dura hasta recargar. */
  toggle(): void {
    const theme = this.current() === 'dark' ? 'light' : 'dark';
    const apply = () => {
      this.document.documentElement.dataset['theme'] = theme;
      this.current.set(theme);
    };
    if (prefersStillness() || !('startViewTransition' in this.document)) apply();
    else this.document.startViewTransition(apply);
    try {
      localStorage.setItem('theme', theme);
    } catch {
      return;
    }
  }
}
