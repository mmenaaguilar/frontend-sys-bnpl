import { render } from '../../../../testing.spec-helper';
import { EXAMPLE, RULES } from '../home.variable';
import { PricingComponent } from './pricing.component';

describe('PricingComponent', () => {
  it('el ejemplo cumple la comisión', async () => {
    const page = await render(PricingComponent, {}, {});

    const { total, commission, net } = EXAMPLE;
    expect(commission.cents).toBe((total.cents * RULES.commissionPercent) / 100);
    expect(net.cents).toBe(total.cents - commission.cents);
    expect(page.text()).toContain('S/ 276.00');
  });
});
