import { ApiError } from '@core/utils/api-error';
import { type Api, merchant, render } from '../../../../../testing.spec-helper';
import { MerchantIntegrationComponent } from './merchant-integration.component';

describe('MerchantIntegrationComponent', () => {
  const open = (api: Partial<Api> = {}) => render(MerchantIntegrationComponent, { merchant }, api);

  it('explica cómo conectarse', async () => {
    const { text } = await open();

    expect(text()).toContain('/api/orders');
  });

  it('cuenta cómo respondió la tienda al aviso de prueba', async () => {
    const sendTestNotice = vi
      .fn<Api['sendTestNotice']>()
      .mockResolvedValueOnce({ delivered: true, status: 204 })
      .mockResolvedValueOnce({ delivered: false, status: 401 })
      .mockResolvedValueOnce({ delivered: false });
    const page = await open({ sendTestNotice });
    for (const result of ['recibió el aviso', 'código 401', 'no respondió']) {
      await vi.waitFor(() => page.click('Enviar aviso de prueba'));
      await vi.waitFor(() => expect(page.text()).toContain(result));
    }
  });

  it('cambia una clave solo después de confirmarlo', async () => {
    const renewCredential = vi.fn(async () => ({ key: 'nueva' }));
    const page = await open({ renewCredential });
    await page.click('Cambiar clave secreta');
    expect(renewCredential).not.toHaveBeenCalled();
    await page.click('Sí, cambiarla');

    expect(renewCredential).toHaveBeenCalledWith('store-1', 'key');
    await vi.waitFor(() => expect(page.text()).toContain('nueva'));
  });

  it('si no se pudo cambiar, lo explica y deja la ventana abierta', async () => {
    const page = await open({
      renewCredential: async () => {
        throw new ApiError('No se pudo cambiar.', 422);
      },
    });
    await page.click('Cambiar clave de firma');
    await page.click('Sí, cambiarla');
    await vi.waitFor(() =>
      expect(page.element.querySelector('dialog')?.textContent).toContain('No se pudo cambiar.'),
    );

    await page.click('Cancelar');
    expect(page.element.querySelector('dialog')).toBeNull();
  });
});
