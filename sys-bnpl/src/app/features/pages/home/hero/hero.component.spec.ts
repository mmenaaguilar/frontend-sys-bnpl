import { render } from '../../../../testing.spec-helper';
import { HeroComponent } from './hero.component';

describe('HeroComponent', () => {
  it('propone vender en cuotas y lleva a registrar la tienda', async () => {
    const page = await render(HeroComponent, {}, {});

    expect(page.text()).toContain('Vende en cuotas. Cobra completo.');
    expect(page.text()).toContain('8 % de comisión');
    expect(page.element.querySelector('a')?.pathname).toBe('/business/register');
  });
});
