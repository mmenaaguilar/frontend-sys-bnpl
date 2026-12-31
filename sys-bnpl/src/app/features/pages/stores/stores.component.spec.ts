import { render } from '../../../testing.spec-helper';
import { StoresComponent } from './stores.component';

describe('StoresComponent', () => {
  it('explica cuánto recibe la tienda y cómo conectarse', async () => {
    const page = await render(StoresComponent, {}, {});

    expect(page.text()).toContain('Cobra completo');
    expect(page.element.querySelector('app-integration')?.textContent).toContain('Copiar');
    expect(page.text()).toContain('S/ 276.00');
  });
});
