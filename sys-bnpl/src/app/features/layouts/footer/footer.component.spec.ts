import { render } from '../../../testing.spec-helper';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  it('aclara que es una demostración', async () => {
    const page = await render(FooterComponent, {}, {});

    expect(page.text()).toContain('el dinero es de prueba');
  });
});
