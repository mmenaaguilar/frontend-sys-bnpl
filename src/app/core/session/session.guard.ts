import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { Session } from './session';

/** Pide identificarse y después vuelve a la página pedida. */
export const sessionGuard: CanActivateFn = async (_route, state) => {
  const session = inject(Session);
  const router = inject(Router);
  await session.load();
  return session.customer()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnTo: state.url } });
};
