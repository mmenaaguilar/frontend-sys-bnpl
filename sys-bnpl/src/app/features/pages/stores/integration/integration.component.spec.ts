import { render } from '../../../../testing.spec-helper';
import { IntegrationComponent } from './integration.component';

describe('IntegrationComponent', () => {
  it('muestra la petición y el aviso, y explica si no se pudo copiar', async () => {
    const page = await render(IntegrationComponent, {}, {});

    expect(page.text()).toContain('TU_CLAVE_SECRETA');
    expect(page.text()).toContain('order.approved');

    await page.click('Copiar');
    await vi.waitFor(() => expect(page.text()).toContain('cópialo a mano'));
  });
});
