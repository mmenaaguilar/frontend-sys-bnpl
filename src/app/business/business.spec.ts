import { ApiError } from '../core/api/api-error';
import type { BnplApi } from '../core/api/bnpl-api';
import { merchant, render } from '../testing.spec-helper';
import { Business } from './business';

describe('Business', () => {
  const register = async (registerMerchant: BnplApi['registerMerchant']) => {
    const page = await render(Business, {}, { getMerchants: async () => [], registerMerchant });
    expect(page.text()).toContain('Aún no tienes tiendas');
    await page.click('Registrar una tienda');
    for (const [id, value] of [
      ['name', 'Café Rosa'],
      ['origins', 'https://cafe.pe\n  https://www.cafe.pe\n'],
      ['webhook', 'https://cafe.pe/avisos'],
    ]) {
      const field = page.element.querySelector<HTMLInputElement>(`#${id}`);
      if (field) field.value = value;
    }
    await page.click('Registrar tienda');
    return page;
  };

  it('registra una tienda y muestra sus claves una vez', async () => {
    const registerMerchant = vi.fn(async () => ({ merchant, key: 'k-1', webhookSecret: 'w-1' }));
    const page = await register(registerMerchant);

    expect(registerMerchant).toHaveBeenCalledWith({
      name: 'Café Rosa',
      returnOrigins: ['https://cafe.pe', 'https://www.cafe.pe'],
      webhookUrl: 'https://cafe.pe/avisos',
    });
    await vi.waitFor(() => expect(page.text()).toContain('k-1'));
    expect(page.text()).toContain('w-1');
    expect(page.text()).toContain('Espera aprobación');

    await page.click('Registrar una tienda');
    expect(page.text()).not.toContain('k-1');
  });

  it('explica qué dato no sirve y conserva lo escrito', async () => {
    const page = await register(async () => {
      throw new ApiError('La dirección debe ser pública.', 422);
    });

    await vi.waitFor(() => expect(page.text()).toContain('debe ser pública'));
    expect(page.element.querySelector<HTMLInputElement>('#name')?.value).toBe('Café Rosa');
  });
});
