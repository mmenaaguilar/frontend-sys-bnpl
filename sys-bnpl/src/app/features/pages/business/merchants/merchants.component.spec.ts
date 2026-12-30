import { merchant, render } from '../../../../testing.spec-helper';
import { MerchantsComponent } from './merchants.component';

describe('MerchantsComponent', () => {
  it('muestra las tiendas y su estado', async () => {
    const { text } = await render(MerchantsComponent, {}, { getMerchants: async () => [merchant] });

    await vi.waitFor(() => expect(text()).toContain('Café Rosa'));
    expect(text()).toContain('Espera aprobación');
    expect(text()).toContain('Registrar una tienda');
  });
});
