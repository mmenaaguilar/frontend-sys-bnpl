import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { SessionService } from '@core/services/session.service';

/** Pide identificarse y después vuelve a la página pedida. */
const requireSession =
  (isAllowed: (session: SessionService) => boolean, elsewhere = '/'): CanActivateFn =>
  async (_route, state) => {
    const session = inject(SessionService);
    const router = inject(Router);
    await session.load();
    if (isAllowed(session)) return true;
    return session.customer()
      ? router.createUrlTree([elsewhere])
      : router.createUrlTree(['/login'], { queryParams: { returnTo: state.url } });
  };

export const sessionGuard = requireSession((session) => !!session.customer());

/** Quien aún no maneja tiendas pasa a registrarse como dueño. */
export const storesGuard = requireSession(
  (session) => session.managesStores(),
  '/business/register',
);

/** Los demás vuelven al inicio. El backend comprueba el permiso otra vez. */
export const adminGuard = requireSession((session) => session.admin());
