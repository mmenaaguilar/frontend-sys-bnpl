import { render } from '../../../../testing.spec-helper';
import { StoreHeroComponent } from './store-hero.component';

describe('StoreHeroComponent', () => {
  it('propone vender en cuotas y lleva a registrar la tienda', async () => {
    const page = await render(StoreHeroComponent, {}, {});

    expect(page.text()).toContain('Vende en cuotas. Cobra completo.');
    expect(page.text()).toContain('S/ 276.00');
    expect(page.element.querySelector('a')?.pathname).toBe('/business/register');
  });
});
