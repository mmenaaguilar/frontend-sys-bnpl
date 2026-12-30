import { computed, inject, type Signal } from '@angular/core';
import { isActive, Router } from '@angular/router';

export type LandingWorld = 'client' | 'stores';

/** Página de inicio que se está viendo, la de clientes o la de tiendas. Da su color a la cabecera. */
export const landingWorld = (): Signal<LandingWorld | undefined> => {
  const router = inject(Router);
  const isOpen = (url: string) =>
    isActive(url, router, {
      paths: 'exact',
      queryParams: 'ignored',
      fragment: 'ignored',
      matrixParams: 'ignored',
    });
  const isClient = isOpen('/');
  const isStores = isOpen('/stores');
  return computed(() => (isStores() ? 'stores' : isClient() ? 'client' : undefined));
};
