import { render } from '../../../../testing.spec-helper';
import { EXAMPLE } from '../home.variable';
import { ForCustomersComponent } from './for-customers.component';

describe('ForCustomersComponent', () => {
  it('reparte la compra en cuotas que suman su total y dice el costo del atraso', async () => {
    const page = await render(ForCustomersComponent, {}, {});

    const { total, installments } = EXAMPLE;
    expect(installments.reduce((sum, { amount }) => sum + amount.cents, 0)).toBe(total.cents);
    expect(page.text()).toContain('S/ 5.00 por cuota');
    expect(page.text()).toContain('S/ 15.00 por compra');
  });
});
