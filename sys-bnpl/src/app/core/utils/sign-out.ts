import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { MessagesService } from '../services/messages.service';
import { SessionService } from '../services/session.service';
import { errorMessage } from './api-error';

/** Prepara la acción de cerrar la sesión y volver al ingreso. */
export const createSignOut = (): (() => Promise<void>) => {
  const messages = inject(MessagesService);
  const session = inject(SessionService);
  const router = inject(Router);
  return async () => {
    messages.clear();
    try {
      await session.signOut();
      await router.navigateByUrl('/login');
    } catch (error) {
      messages.error(errorMessage(error));
    }
  };
};
