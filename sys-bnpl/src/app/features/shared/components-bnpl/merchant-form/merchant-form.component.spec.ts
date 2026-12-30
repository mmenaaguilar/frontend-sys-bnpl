import { merchant, render } from '../../../../testing.spec-helper';
import { MerchantFormComponent } from './merchant-form.component';

describe('MerchantFormComponent', () => {
  it('separa los sitios de retorno, uno por línea', async () => {
    const returnOrigins = ['https://cafe.pe', 'https://www.cafe.pe'];
    const settings = { ...merchant, returnOrigins };
    const page = await render(MerchantFormComponent, { action: 'Guardar', settings }, {});
    const send = vi.fn();
    page.component.send.subscribe(send);
    await page.click('Guardar');

    expect(send).toHaveBeenCalledWith({
      name: merchant.name,
      returnOrigins,
      webhookUrl: merchant.webhookUrl,
    });
  });
});
