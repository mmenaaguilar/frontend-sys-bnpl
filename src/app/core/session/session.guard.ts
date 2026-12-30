import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import type { Account } from '../api/api.models';
import { Session } from './session';

/** Pide identificarse y después vuelve a la página pedida. */
const requireRole =
  (role: Account['role']): CanActivateFn =>
  async (_route, state) => {
    const session = inject(Session);
    const router = inject(Router);
    await session.load();
    if (session.account()?.role === role) return true;
    return role === 'admin' && session.customer()
      ? router.createUrlTree(['/'])
      : router.createUrlTree(['/login'], { queryParams: { returnTo: state.url } });
  };

export const sessionGuard = requireRole('customer');

/** Un cliente vuelve al inicio. El backend comprueba el permiso otra vez. */
export const adminGuard = requireRole('admin');
