import { render } from '../../../../testing.spec-helper';
import { ForStoresComponent } from './for-stores.component';

describe('ForStoresComponent', () => {
  it('dice la comisión y lleva a registrar una tienda', async () => {
    const page = await render(ForStoresComponent, {}, {});

    expect(page.text()).toContain('8 %');
    expect(page.element.querySelector('a')?.pathname).toBe('/business/register');
  });
});
