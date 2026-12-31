import { type Api, company, merchant, render } from '../../../../../testing.spec-helper';
import { MerchantSettingsComponent } from './merchant-settings.component';

describe('MerchantSettingsComponent', () => {
  const open = (api: Partial<Api> = {}, changes = {}) =>
    render(MerchantSettingsComponent, { merchant: { ...merchant, ...changes } }, api);

  it('guarda los datos de la empresa', async () => {
    const updateCompany = vi.fn(async () => merchant);
    const page = await open({ updateCompany }, { company: undefined });
    for (const [id, value] of [
      ['ruc', company.ruc],
      ['legal-name', company.legalName],
      ['address', company.address],
      ['phone', company.phone],
    ]) {
      const field = page.element.querySelector<HTMLInputElement>(`#${id}`);
      if (field) field.value = value;
    }
    await page.click('Guardar empresa');

    expect(updateCompany).toHaveBeenCalledWith('store-1', company);
    await vi.waitFor(() => expect(page.text()).toContain('Datos de la empresa guardados.'));
  });

  it('aprobada, no deja cambiar el RUC', async () => {
    const page = await open({}, { status: 'active' });

    expect(page.element.querySelector<HTMLInputElement>('#ruc')?.readOnly).toBe(true);
    expect(page.element.querySelector<HTMLInputElement>('#phone')?.readOnly).toBe(false);
  });

  it('desvincula la tienda solo después de confirmarlo', async () => {
    const closeMerchant = vi.fn(async () => ({ ...merchant, status: 'closed' as const }));
    const page = await open({ closeMerchant });
    await page.click('Desvincular');
    await page.click('Cancelar');
    expect(page.element.querySelector('dialog')).toBeNull();
    expect(closeMerchant).not.toHaveBeenCalled();

    await page.click('Desvincular');
    await page.click('Sí, desvincularla');
    expect(closeMerchant).toHaveBeenCalledWith('store-1');
  });
});
