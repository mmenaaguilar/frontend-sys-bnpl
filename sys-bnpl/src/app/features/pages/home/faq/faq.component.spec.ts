import { render } from '../../../../testing.spec-helper';
import { FaqComponent } from './faq.component';

describe('FaqComponent', () => {
  it('aclara que el dinero es de prueba', async () => {
    const page = await render(FaqComponent, {}, {});

    expect(page.element.querySelectorAll('details').length).toBeGreaterThan(3);
    expect(page.text()).toContain('Es un proyecto de demostración');
  });
});
