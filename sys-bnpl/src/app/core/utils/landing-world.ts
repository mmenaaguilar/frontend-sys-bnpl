import { computed, inject, type Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

export type LandingWorld = 'client' | 'stores';

/** Dirección de la página que se ve. */
const currentUrl = (router: Router): Signal<string> =>
  toSignal(
    router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => router.url),
    ),
    { initialValue: router.url },
  );

/** Lado al que pertenece lo que se ve, clientes o tiendas. Da su color a las páginas de inicio y al ingreso. */
export const landingWorld = (): Signal<LandingWorld | undefined> => {
  const router = inject(Router);
  const url = currentUrl(router);
  return computed(() => {
    const { root, queryParamMap } = router.parseUrl(url());
    const page = (root.children['primary']?.segments ?? []).join('/');
    if (page === 'stores') return 'stores';
    if (page === 'login') {
      return queryParamMap.get('returnTo')?.startsWith('/business') ? 'stores' : 'client';
    }
    return page === '' ? 'client' : undefined;
  });
};

/** Color propio de la barra. Al pagar un pedido usa el verde de clientes. */
export const headerWorld = (): Signal<LandingWorld | undefined> => {
  const url = currentUrl(inject(Router));
  return computed(() => (url().startsWith('/checkout/') ? 'client' : undefined));
};
