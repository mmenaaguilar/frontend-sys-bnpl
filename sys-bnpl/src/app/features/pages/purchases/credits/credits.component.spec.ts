import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { creditWith, newProfile, render } from '../../../../testing.spec-helper';
import { CreditsComponent } from './credits.component';

describe('CreditsComponent', () => {
  it('muestra cada compra con su saldo', async () => {
    const page = await render(
      CreditsComponent,
      {},
      {
        getCreditProfile: async () => newProfile,
        getCredits: async () => [creditWith('active', ['paid', 'pending', 'pending', 'pending'])],
      },
    );

    expect(page.text()).toContain('Al día');
    expect(page.text()).toContain('Falta pagar S/ 225.00 de S/ 300.00');
    expect(page.element.querySelector('a')?.pathname).toBe('/credits/credit-1');
  });

  it('muestra 4 compras por página, las recientes primero, y no pasa de la última', async () => {
    const list = Array.from({ length: 6 }, (_, index) => ({
      ...creditWith('paid', ['paid', 'paid', 'paid', 'paid']),
      id: `credit-${index + 1}`,
    }));
    const page = await render(
      CreditsComponent,
      {},
      { getCreditProfile: async () => newProfile, getCredits: async () => list },
    );
    const paths = () =>
      [...page.element.querySelectorAll<HTMLAnchorElement>('.card a')].map((link) => link.pathname);
    expect(paths()).toEqual([6, 5, 4, 3].map((id) => `/credits/credit-${id}`));
    await page.click('Página siguiente');
    expect(TestBed.inject(Router).url).toBe('/credits?page=2#purchases');

    await page.set('page', '9');
    expect(paths()).toEqual(['/credits/credit-2', '/credits/credit-1']);
    expect(page.text()).toContain('Mostrando 5 al 6 de 6 compras');
    await page.set('page', 'x');
    expect(paths()[0]).toBe('/credits/credit-6');
  });

  it('explica qué hacer cuando no hay compras', async () => {
    const page = await render(
      CreditsComponent,
      {},
      { getCreditProfile: async () => newProfile, getCredits: async () => [] },
    );

    expect(page.text()).toContain('Tus puntos: 0');
    expect(page.text()).toContain('Aún no tienes compras');
  });

  it('muestra las compras aunque falle el perfil', async () => {
    const page = await render(
      CreditsComponent,
      {},
      {
        getCreditProfile: () => Promise.reject(new Error('fallo')),
        getCredits: async () => [creditWith('active', ['paid', 'pending', 'pending', 'pending'])],
      },
    );

    expect(page.text()).toContain('No pudimos mostrar tus puntos');
    expect(page.text()).toContain('Falta pagar S/ 225.00');
  });
});
