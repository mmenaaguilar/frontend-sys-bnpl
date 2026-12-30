import { render } from '../../../../../testing.spec-helper';
import { PricingComponent } from './pricing.component';

describe('PricingComponent', () => {
  it('dice la comisión y que no hay otros costos', async () => {
    const page = await render(PricingComponent, {}, {});

    expect(page.text()).toContain('8 % por venta');
    expect(page.text()).toContain('Sin costo por registrarte');
  });
});
