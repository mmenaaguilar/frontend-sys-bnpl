import { render } from '../../../testing.spec-helper';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  it('explica las cuotas e invita a registrar una tienda', async () => {
    const page = await render(HomeComponent, {}, {});

    expect(page.text()).toContain('paga en 4 cuotas');
    expect(page.element.querySelector('a')?.pathname).toBe('/business');
  });
});
