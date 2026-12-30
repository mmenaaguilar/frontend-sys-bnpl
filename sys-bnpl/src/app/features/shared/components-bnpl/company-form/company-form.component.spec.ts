import { company, render } from '../../../../testing.spec-helper';
import { CompanyFormComponent } from './company-form.component';

describe('CompanyFormComponent', () => {
  it('envía los datos de la empresa', async () => {
    const page = await render(CompanyFormComponent, { action: 'Guardar', company }, {});
    const send = vi.fn();
    page.component.send.subscribe(send);
    await page.click('Guardar');

    expect(send).toHaveBeenCalledWith(company);
  });

  it('aprobada, solo cambian la dirección y el teléfono', async () => {
    const page = await render(
      CompanyFormComponent,
      { action: 'Guardar', company, isApproved: true },
      {},
    );
    const locked = [...page.element.querySelectorAll('input')].filter((field) => field.readOnly);

    expect(locked.map(({ id }) => id)).toEqual(['ruc', 'legal-name']);
  });
});
