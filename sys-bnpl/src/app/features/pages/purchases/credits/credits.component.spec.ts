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
