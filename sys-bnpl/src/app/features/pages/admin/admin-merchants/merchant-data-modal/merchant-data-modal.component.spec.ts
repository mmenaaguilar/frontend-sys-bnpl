import { company, merchant, render } from '../../../../../testing.spec-helper';
import { MerchantDataModalComponent } from './merchant-data-modal.component';

describe('MerchantDataModalComponent', () => {
  it('muestra los datos de la tienda y dice cuáles faltan', async () => {
    const page = await render(MerchantDataModalComponent, { merchant }, {});
    const closed = vi.fn();
    page.component.closed.subscribe(closed);
    for (const text of [merchant.name, company.legalName, company.phone, 'https://cafe.pe']) {
      expect(page.text()).toContain(text);
    }
    expect(page.text()).not.toContain('Sin completar');

    await page.set('merchant', { ...merchant, company: undefined, returnOrigins: [] });
    expect(page.text()).toContain('Sin completar');
    await page.click('Cerrar');
    expect(closed).toHaveBeenCalledOnce();
  });
});
