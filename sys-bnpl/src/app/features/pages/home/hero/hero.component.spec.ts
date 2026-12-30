import { render } from '../../../../testing.spec-helper';
import { EXAMPLE } from '../home.variable';
import { HeroComponent } from './hero.component';

describe('HeroComponent', () => {
  it('reparte la compra de ejemplo en cuotas que suman su total', async () => {
    const page = await render(HeroComponent, {}, {});

    const { total, installments } = EXAMPLE;
    expect(installments.reduce((sum, { amount }) => sum + amount.cents, 0)).toBe(total.cents);
    expect(page.element.querySelectorAll('li')).toHaveLength(4);
    expect(page.text()).toContain('S/ 300.00');
  });
});
