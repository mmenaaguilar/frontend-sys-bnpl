import { TestBed } from '@angular/core/testing';
import { SessionService } from '@core/services/session.service';
import { render } from '../../../../testing.spec-helper';
import { EXAMPLE } from '../home.variable';
import { HeroComponent } from './hero.component';

describe('HeroComponent', () => {
  it('invita al cliente a crear su cuenta', async () => {
    const page = await render(HeroComponent, {}, {});

    expect(page.text()).toContain('Compra hoy. Paga en 4 cuotas.');
    expect(page.text()).toContain('Crear mi cuenta');
    expect(page.element.querySelector('a')?.pathname).toBe('/login');
  });

  it('a quien ya entró le ofrece ver sus compras', async () => {
    const page = await render(HeroComponent, {}, {});
    TestBed.inject(SessionService).start({
      id: 'a',
      email: 'ana@example.com',
      name: 'Ana',
      role: 'customer',
      hasPassword: false,
    });

    await vi.waitFor(() => expect(page.text()).toContain('Ver mis compras'));
    expect(page.element.querySelector('a')?.pathname).toBe('/credits');
  });

  it('reparte la compra de ejemplo en cuotas que suman su total', () => {
    const { total, installments } = EXAMPLE;

    expect(installments.reduce((sum, { amount }) => sum + amount.cents, 0)).toBe(total.cents);
  });
});
