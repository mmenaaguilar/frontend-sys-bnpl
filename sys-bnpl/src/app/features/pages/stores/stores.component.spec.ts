import { render } from '../../../testing.spec-helper';
import { StoresComponent } from './stores.component';

describe('StoresComponent', () => {
  it('tiene las secciones a las que llevan los enlaces de la cabecera', async () => {
    const page = await render(StoresComponent, {}, {});

    expect(page.text()).toContain('Cobra completo');
    expect(page.element.querySelector('#integration')?.textContent).toContain('Copiar');
    expect(page.element.querySelector('#pricing')?.textContent).toContain('S/ 276.00');
  });
});
