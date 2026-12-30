import { render } from '../../../testing.spec-helper';
import { DocsComponent } from './docs.component';

describe('DocsComponent', () => {
  it('avisa que aún no tiene contenido', async () => {
    const page = await render(DocsComponent, {}, {});

    expect(page.text()).toContain('Muy pronto');
  });
});
