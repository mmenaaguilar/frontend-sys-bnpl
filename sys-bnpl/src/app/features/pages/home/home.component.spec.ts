import { render } from '../../../testing.spec-helper';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  it('tiene las secciones a las que llevan los enlaces de la cabecera', async () => {
    const page = await render(HomeComponent, {}, {});

    expect(page.text()).toContain('Paga en 4 cuotas');
    expect(page.element.querySelector('#stores')?.textContent).toContain('Vende en cuotas');
    expect(page.element.querySelector('#integration')?.textContent).toContain('Copiar');
    expect(page.element.querySelector('#pricing')?.textContent).toContain('S/ 276.00');
  });
});
