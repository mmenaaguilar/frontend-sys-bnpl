import { render } from '../../../../testing.spec-helper';
import { PaymentMethodPickerComponent } from './payment-method-picker.component';

describe('PaymentMethodPickerComponent', () => {
  const open = (methods: readonly string[]) =>
    render(PaymentMethodPickerComponent, { methods, selected: methods[0] }, {});

  it('deja elegir entre varios medios, aunque uno sea nuevo', async () => {
    const page = await open(['paypal', 'otro']);
    expect(page.text()).toContain('Se cobra en dólares');
    expect(page.element.querySelectorAll('label path[d]')).toHaveLength(2);
    await page.click('otro');

    expect(page.element.querySelectorAll<HTMLInputElement>('input')[1].checked).toBe(true);
  });

  it('con un solo medio no pregunta', async () => {
    const page = await open(['stripe']);

    expect(page.element.querySelector('input')).toBeNull();
  });
});
