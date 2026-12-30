import { render } from '../../../testing.spec-helper';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  it('tiene las secciones a las que llevan los enlaces de la cabecera', async () => {
    const page = await render(HomeComponent, {}, {});

    expect(page.text()).toContain('paga en 4 cuotas');
    expect(page.element.querySelector('#how-it-works')?.textContent).toContain('Cómo funciona');
    expect(page.element.querySelector('#stores')?.textContent).toContain('Registrar mi tienda');
  });
});
