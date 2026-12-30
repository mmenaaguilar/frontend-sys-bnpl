import { render } from '../../../../testing.spec-helper';
import { ForStoresComponent } from './for-stores.component';

describe('ForStoresComponent', () => {
  it('propone vender en cuotas y lleva a registrar la tienda', async () => {
    const page = await render(ForStoresComponent, {}, {});

    expect(page.text()).toContain('Vende en cuotas. Cobra completo.');
    expect(page.text()).toContain('S/ 276.00');
    expect(page.element.querySelector('a')?.pathname).toBe('/business/register');
  });
});
