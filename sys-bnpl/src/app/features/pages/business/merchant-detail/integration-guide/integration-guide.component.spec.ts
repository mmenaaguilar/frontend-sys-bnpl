import { render } from '../../../../../testing.spec-helper';
import { IntegrationGuideComponent } from './integration-guide.component';

describe('IntegrationGuideComponent', () => {
  it('muestra cómo registrar un pedido y qué aviso prueba el pago', async () => {
    const page = await render(IntegrationGuideComponent, {}, {});

    expect(page.text()).toContain(`POST ${location.origin}/api/orders`);
    expect(page.text()).toContain('order.approved');
  });
});
