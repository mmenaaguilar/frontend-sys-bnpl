import type { ActivatedRouteSnapshot } from '@angular/router';
import { keepLandingTransition } from './landing-transition';

const routes: Record<string, object> = {
  '': { path: '' },
  stores: { path: 'stores' },
  docs: { path: 'docs' },
};

const root = (path: string) => {
  const page = { data: { isLanding: path !== 'docs' }, routeConfig: routes[path] };
  return { data: {}, firstChild: page } as unknown as ActivatedRouteSnapshot;
};

describe('keepLandingTransition', () => {
  beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: false })));
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    { from: '', to: 'stores', skips: 0 },
    { from: 'stores', to: 'stores', skips: 1 },
    { from: '', to: 'docs', skips: 1 },
    { from: 'docs', to: 'stores', skips: 1 },
  ])('de «$from» a «$to»', async ({ from, to, skips }) => {
    const skipTransition = vi.fn();
    const transition = { skipTransition, finished: Promise.resolve() } as unknown as ViewTransition;
    keepLandingTransition({ transition, from: root(from), to: root(to) });

    expect(skipTransition).toHaveBeenCalledTimes(skips);
    await vi.waitFor(() => expect(document.documentElement.dataset['sweep']).toBeUndefined());
  });
});
