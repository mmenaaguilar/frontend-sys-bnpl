import { inject, type Signal, signal } from '@angular/core';
import { MessagesService } from '../services/messages.service';
import { errorMessage } from './api-error';

export interface Sender {
  readonly isSending: Signal<boolean>;
  /** Ejecuta la acción si no hay otra en marcha. Si falla, muestra el motivo. */
  readonly send: (action: () => Promise<void>) => Promise<void>;
}

/** Prepara el envío de acciones de una pantalla, de una en una. */
export const createSender = (): Sender => {
  const messages = inject(MessagesService);
  const isSending = signal(false);
  return {
    isSending: isSending.asReadonly(),
    send: async (action) => {
      if (isSending()) return;
      isSending.set(true);
      messages.clear();
      try {
        await action();
      } catch (error) {
        messages.error(errorMessage(error));
      } finally {
        isSending.set(false);
      }
    },
  };
};
