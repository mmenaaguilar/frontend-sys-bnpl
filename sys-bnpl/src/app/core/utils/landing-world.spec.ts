import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { headerWorld, landingWorld } from './landing-world';

describe('landingWorld', () => {
  it.each([
    { url: '/', world: 'client' },
    { url: '/stores#integration', world: 'stores' },
    { url: '/login', world: 'client' },
    { url: '/login?returnTo=%2Fbusiness%2Fregister', world: 'stores' },
    { url: '/credits', world: undefined },
  ])('reconoce $url', async ({ url, world }) => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    const current = TestBed.runInInjectionContext(landingWorld);
    await TestBed.inject(Router).navigateByUrl(url);

    expect(current()).toBe(world);
  });
});

describe('headerWorld', () => {
  it('pone la barra verde al pagar y la devuelve al salir', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    const current = TestBed.runInInjectionContext(headerWorld);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/checkout/order-1');
    expect(current()).toBe('client');

    await router.navigateByUrl('/credits');
    expect(current()).toBeUndefined();
  });
});
