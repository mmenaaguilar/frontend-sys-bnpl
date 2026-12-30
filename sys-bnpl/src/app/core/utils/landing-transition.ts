import type { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';
import { prefersStillness } from './motion';

const pageOf = (route: ActivatedRouteSnapshot): ActivatedRouteSnapshot =>
  route.firstChild ? pageOf(route.firstChild) : route;

/** Pinta la página nueva sobre la anterior al pasar de clientes a tiendas, o al revés. */
export const keepLandingTransition = ({ transition, from, to }: ViewTransitionInfo): void => {
  const [previous, next] = [pageOf(from), pageOf(to)];
  const areLandings = [previous, next].every((page) => page.data['isLanding'] === true);
  if (prefersStillness() || !areLandings || previous.routeConfig === next.routeConfig) {
    transition.skipTransition();
    return;
  }
  const { dataset } = document.documentElement;
  dataset['sweep'] = next.routeConfig?.path === 'stores' ? 'left' : 'right';
  const clear = () => delete dataset['sweep'];
  transition.finished.then(clear, clear);
};
