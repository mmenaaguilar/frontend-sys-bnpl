import type { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';
import { prefersStillness } from './motion';

const pageOf = (route: ActivatedRouteSnapshot): ActivatedRouteSnapshot =>
  route.firstChild ? pageOf(route.firstChild) : route;

/** Deja la transición suave solo al pasar de la página de clientes a la de tiendas, o al revés. */
export const keepLandingTransition = ({ transition, from, to }: ViewTransitionInfo): void => {
  const pages = [pageOf(from), pageOf(to)];
  const areLandings = pages.every((page) => page.data['isLanding'] === true);
  const isSamePage = pages[0].routeConfig === pages[1].routeConfig;
  if (prefersStillness() || !areLandings || isSamePage) transition.skipTransition();
};
