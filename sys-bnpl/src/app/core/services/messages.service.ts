import { inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';

export interface Message {
  readonly type: 'success' | 'danger';
  readonly text: string;
}

/** Mensaje flotante con el resultado de una acción. Se ve uno a la vez: el nuevo reemplaza al anterior. */
@Injectable({ providedIn: 'root' })
export class MessagesService {
  private readonly current = signal<Message | undefined>(undefined);
  readonly message = this.current.asReadonly();

  constructor() {
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event instanceof NavigationStart && this.current()?.type === 'danger') this.clear();
      });
  }

  /** Algo salió bien. Se cierra solo. */
  success(text: string): void {
    this.current.set({ type: 'success', text });
  }

  /** Algo salió mal. Se queda hasta cerrarlo, intentar otra acción o cambiar de página. */
  error(text: string): void {
    this.current.set({ type: 'danger', text });
  }

  clear(): void {
    this.current.set(undefined);
  }
}
