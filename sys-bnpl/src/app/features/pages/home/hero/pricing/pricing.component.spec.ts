import { render } from '../../../../../testing.spec-helper';
import { PricingComponent } from './pricing.component';

describe('PricingComponent', () => {
  it('dice cuánto recibe la tienda, sin fijar un porcentaje', async () => {
    const page = await render(PricingComponent, {}, {});

    expect(page.text()).toContain('De una venta de S/ 300.00 recibes S/ 276.00');
    expect(page.text()).not.toContain('%');
    expect(page.text()).toContain('Sin costo por registrarte');
  });
});
