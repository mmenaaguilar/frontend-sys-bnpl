import { render } from '../../../testing.spec-helper';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  it('tiene las secciones a las que llevan los enlaces de la cabecera', async () => {
    const page = await render(HomeComponent, {}, {});

    expect(page.text()).toContain('Cobra completo');
    expect(page.element.querySelector('#how-it-works')?.textContent).toContain('Así viaja');
    expect(page.element.querySelector('#integration')?.textContent).toContain('Copiar');
    expect(page.element.querySelector('#pricing')?.textContent).toContain('S/ 276.00');
  });
});
