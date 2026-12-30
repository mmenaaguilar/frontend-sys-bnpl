import { render } from '../../../../testing.spec-helper';
import { PaymentMethodsComponent } from './payment-methods.component';

describe('PaymentMethodsComponent', () => {
  it('nombra los medios y aclara que son de prueba', async () => {
    const page = await render(PaymentMethodsComponent, {}, {});

    expect(page.element.querySelectorAll('li')).toHaveLength(3);
    expect(page.element.querySelectorAll('li path[d]')).toHaveLength(3);
    expect(page.text()).toContain('modo de prueba');
  });
});
