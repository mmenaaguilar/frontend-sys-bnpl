import { creditWith, render } from '../testing.spec-helper';
import { Credits } from './credits';

describe('Credits', () => {
  it('muestra cada compra con su saldo', async () => {
    const page = await render(
      Credits,
      {},
      {
        getCredits: async () => [creditWith('active', ['paid', 'pending', 'pending', 'pending'])],
      },
    );

    expect(page.text()).toContain('Al día');
    expect(page.text()).toContain('Falta pagar S/ 225.00 de S/ 300.00');
    expect(page.element.querySelector('a')?.pathname).toBe('/credits/credit-1');
  });

  it('explica qué hacer cuando no hay compras', async () => {
    const page = await render(Credits, {}, { getCredits: async () => [] });

    expect(page.text()).toContain('Aún no tienes compras');
  });
});
