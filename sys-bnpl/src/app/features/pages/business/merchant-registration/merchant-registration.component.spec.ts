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
  const open = async (registerMerchant: Api['registerMerchant']) => {
    const getAccount = vi.fn(async () => account);
    const page = await render(MerchantRegistrationComponent, {}, { getAccount, registerMerchant });
    await vi.waitFor(() => expect(page.element.querySelector('#ruc')).not.toBeNull());
    const fill = (values: Record<string, string>) => {
      for (const [id, value] of Object.entries(values)) {
        const field = page.element.querySelector<HTMLInputElement>(`#${id}`);
        if (!field) throw new Error(`No existe el campo ${id}.`);
        field.value = value;
        field.dispatchEvent(new Event('input'));
      }
    };
    return { ...page, fill, getAccount };
  };
  const values = {
    ruc: company.ruc,
    'legal-name': company.legalName,
    address: company.address,
    phone: company.phone,
    name: 'Café Rosa',
  };

  it('la crea con la empresa y el nombre, muestra las claves y actualiza el rol', async () => {
    const registerMerchant = vi.fn(async () => ({ merchant, key: 'k-1', webhookSecret: 'w-1' }));
    const page = await open(registerMerchant);
    page.fill(values);
    await page.click('Registrar tienda');

    expect(registerMerchant).toHaveBeenCalledWith({ name: 'Café Rosa', company });
    await vi.waitFor(() => expect(page.text()).toContain('k-1'));
    expect(page.text()).toContain('w-1');
    expect(page.text()).toContain('completa sus direcciones en Ajustes');
    expect(page.getAccount).toHaveBeenCalled();
  });

  it('señala lo que falta antes de enviar', async () => {
    const registerMerchant = vi.fn();
    const page = await open(registerMerchant);
    page.fill({ ...values, ruc: '2010', name: '' });
    await page.click('Registrar tienda');

    await vi.waitFor(() => expect(page.text()).toContain('Escribe los 11 números del RUC.'));
    expect(page.text()).toContain('Completa este dato.');
    expect(registerMerchant).not.toHaveBeenCalled();
  });

  it('si el backend la rechaza, explica por qué y conserva lo escrito', async () => {
    const page = await open(async () => {
      throw new ApiError('El RUC no es válido.', 422);
    });
    page.fill(values);
    await page.click('Registrar tienda');

    await vi.waitFor(() => expect(page.text()).toContain('El RUC no es válido.'));
    expect(page.element.querySelector<HTMLInputElement>('#name')?.value).toBe('Café Rosa');
  });
});
