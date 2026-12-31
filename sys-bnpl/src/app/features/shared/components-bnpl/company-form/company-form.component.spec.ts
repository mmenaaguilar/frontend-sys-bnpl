import { company, render } from '../../../../testing.spec-helper';
import { CompanyFormComponent } from './company-form.component';

describe('CompanyFormComponent', () => {
  const open = async (inputs: Record<string, unknown>) => {
    const page = await render(CompanyFormComponent, { action: 'Guardar', ...inputs }, {});
    const send = vi.fn();
    page.component.send.subscribe(send);
    return { ...page, send };
  };

  it('sin aprobar, pide los cuatro datos y revisa el RUC', async () => {
    const page = await open({});
    await page.write({
      ruc: '123',
      'legal-name': company.legalName,
      address: company.address,
      phone: company.phone,
    });
    await page.click('Guardar');
    await vi.waitFor(() => expect(page.text()).toContain('Escribe los 11 números del RUC.'));
    expect(page.send).not.toHaveBeenCalled();
    await page.write({ ruc: company.ruc });
    await page.click('Guardar');

    expect(page.send).toHaveBeenCalledWith(company);
  });

  it('aprobada, muestra el RUC como texto y solo cambian la dirección y el teléfono', async () => {
    const page = await open({ company, isApproved: true });
    const ids = [...page.element.querySelectorAll('input')].map(({ id }) => id);
    expect(ids).toEqual(['address', 'phone']);
    expect(page.text()).toContain(company.ruc);
    expect(page.element.querySelector<HTMLButtonElement>('.button')?.disabled).toBe(true);
    await page.write({ phone: '952000222' });
    await page.click('Guardar');

    expect(page.send).toHaveBeenCalledWith({ ...company, phone: '952000222' });
  });
});
