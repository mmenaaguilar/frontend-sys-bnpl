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
        getCreditPage: async () => ({
          credits: [creditWith('active', ['paid', 'pending', 'pending', 'pending'])],
          total: 1,
        }),
      },
    );

    expect(page.text()).toContain('Al día');
    expect(page.text()).toContain('Falta pagar S/ 225.00 de S/ 300.00');
    expect(page.element.querySelector('a')?.pathname).toBe('/credits/credit-1');
  });

  it('pide cada página al backend y no pasa de la última', async () => {
    const getCreditPage = vi.fn(async (page: number) => ({
      credits: page > 2 ? [] : [{ ...creditWith('paid', []), id: `credit-${page}` }],
      total: 6,
    }));
    const page = await render(
      CreditsComponent,
      {},
      { getCreditProfile: async () => newProfile, getCreditPage },
    );
    expect(getCreditPage).toHaveBeenCalledExactlyOnceWith(1);
    await page.click('Página siguiente');
    expect(TestBed.inject(Router).url).toBe('/credits?page=2#purchases');

    await page.set('page', '9');
    expect(getCreditPage.mock.calls).toEqual([[1], [9], [2]]);
    expect(page.element.querySelector<HTMLAnchorElement>('.card a')?.pathname).toBe(
      '/credits/credit-2',
    );
    expect(page.text()).toContain('Mostrando 5 al 6 de 6 compras');
    await page.set('page', 'x');
    expect(getCreditPage).toHaveBeenLastCalledWith(1);
  });

  it('nombra las compras de los movimientos, aunque estén en otra página', async () => {
    const getCreditNames = vi.fn(async () => new Map([['credit-9', 'Botines']]));
    const date = '2026-01-10T15:00:00Z';
    const page = await render(
      CreditsComponent,
      {},
      {
        getCreditProfile: async () => ({
          ...newProfile,
          movements: [
            { type: 'completed' as const, purchaseId: 'credit-9', points: 10, date },
            { type: 'late' as const, purchaseId: 'credit-9', installment: 2, points: -5, date },
          ],
        }),
        getCreditPage: async () => ({ credits: [], total: 0 }),
        getCreditNames,
      },
    );

    expect(getCreditNames).toHaveBeenCalledExactlyOnceWith(['credit-9']);
    expect(page.text()).toContain('Terminaste de pagar: Botines');
  });

  it('explica qué hacer cuando no hay compras', async () => {
    const page = await render(
      CreditsComponent,
      {},
      {
        getCreditProfile: async () => newProfile,
        getCreditPage: async () => ({ credits: [], total: 0 }),
      },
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
        getCreditPage: async () => ({
          credits: [creditWith('active', ['paid', 'pending', 'pending', 'pending'])],
          total: 1,
        }),
      },
    );

    expect(page.text()).toContain('No pudimos mostrar tus puntos');
    expect(page.text()).toContain('Falta pagar S/ 225.00');
  });
});
