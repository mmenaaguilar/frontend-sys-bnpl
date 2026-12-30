import { render } from '../../../../testing.spec-helper';
import { NewCredentialsComponent } from './new-credentials.component';

describe('NewCredentialsComponent', () => {
  it('muestra solo la clave que se creó y explica si no se pudo copiar', async () => {
    const page = await render(NewCredentialsComponent, { credentials: { key: 'abc' } }, {});
    expect(page.text()).toContain('Clave secreta');
    expect(page.text()).not.toContain('Clave de firma');

    await page.click('Copiar clave secreta');
    await vi.waitFor(() => expect(page.text()).toContain('cópiala a mano'));
  });
});
