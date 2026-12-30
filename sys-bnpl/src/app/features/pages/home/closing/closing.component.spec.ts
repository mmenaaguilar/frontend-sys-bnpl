import { render } from '../../../../testing.spec-helper';
import { ClosingComponent } from './closing.component';

describe('ClosingComponent', () => {
  it('lleva a registrar la tienda', async () => {
    const page = await render(ClosingComponent, {}, {});

    expect(page.element.querySelector('a')?.pathname).toBe('/business/register');
  });
});
