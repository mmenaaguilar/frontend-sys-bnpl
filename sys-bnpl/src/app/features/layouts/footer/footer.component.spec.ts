import { render } from '../../../testing.spec-helper';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  it('muestra solo los derechos, con el año actual', async () => {
    const page = await render(FooterComponent, {}, {});

    expect(page.text().trim()).toBe(
      `© ${new Date().getFullYear()} sys-bnpl. Todos los derechos reservados.`,
    );
  });
});
