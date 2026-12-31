import type { Account } from '@core/models/account.model';
import { ApiError } from '@core/utils/api-error';
import { type Api, company, merchant, render } from '../../../../testing.spec-helper';
import { MerchantRegistrationComponent } from './merchant-registration.component';

const account: Account = {
  id: '1',
  email: 'rosa@example.com',
  name: 'Rosa',
  role: 'owner',
  hasPassword: false,
};

describe('MerchantRegistrationComponent', () => {
  const register = async (registerMerchant: Api['registerMerchant']) => {
    const getAccount = vi.fn(async () => account);
    const page = await render(MerchantRegistrationComponent, {}, { getAccount, registerMerchant });
    const fill = (values: Record<string, string>) => {
      for (const [id, value] of Object.entries(values)) {
        const field = page.element.querySelector<HTMLInputElement>(`#${id}`);
        if (!field) throw new Error(`No existe el campo ${id}.`);
        field.value = value;
      }
    };
    await vi.waitFor(() => expect(page.text()).toContain('1 de 2'));
    fill({
      ruc: company.ruc,
      'legal-name': company.legalName,
      address: company.address,
      phone: company.phone,
    });
    await page.click('Continuar');
    fill({
      name: 'Café Rosa',
      origins: 'https://cafe.pe\n  https://www.cafe.pe\n',
      webhook: 'https://cafe.pe/avisos',
    });
    await page.click('Registrar tienda');
    return { ...page, getAccount };
  };

  it('pide la empresa y la tienda, muestra las claves y actualiza el rol', async () => {
    const registerMerchant = vi.fn(async () => ({ merchant, key: 'k-1', webhookSecret: 'w-1' }));
    const page = await register(registerMerchant);

    expect(registerMerchant).toHaveBeenCalledWith({
      name: 'Café Rosa',
      returnOrigins: ['https://cafe.pe', 'https://www.cafe.pe'],
      webhookUrl: 'https://cafe.pe/avisos',
      company,
    });
    await vi.waitFor(() => expect(page.text()).toContain('k-1'));
    expect(page.text()).toContain('w-1');
    expect(page.getAccount).toHaveBeenCalled();
  });

  it('explica qué dato no sirve y conserva lo escrito', async () => {
    const page = await register(async () => {
      throw new ApiError('El RUC no es válido.', 422);
    });
    await vi.waitFor(() => expect(page.text()).toContain('El RUC no es válido.'));
    expect(page.element.querySelector<HTMLInputElement>('#name')?.value).toBe('Café Rosa');

    await page.click('Corregir los datos de la empresa');
    expect(page.element.querySelector<HTMLInputElement>('#ruc')?.value).toBe(company.ruc);
    await page.click('Continuar');
    expect(page.element.querySelector<HTMLInputElement>('#name')?.value).toBe('Café Rosa');
  });
});
