import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { Session } from './session';

/** Pide elegir un cliente y después vuelve a la página pedida. */
export const sessionGuard: CanActivateFn = (_route, state) =>
  inject(Session).customer()
    ? true
    : inject(Router).createUrlTree(['/login'], { queryParams: { returnTo: state.url } });
