import { render } from '../../../testing.spec-helper';
import { NotFoundComponent } from './not-found.component';

describe('NotFoundComponent', () => {
  it('lleva al inicio', async () => {
    const page = await render(NotFoundComponent, {}, {});

    expect(page.text()).toContain('No encontramos esta página');
    expect(page.element.querySelector('a')?.pathname).toBe('/');
  });
});
