import { render } from '../../../../testing.spec-helper';
import { PaymentMethodsComponent } from './payment-methods.component';

describe('PaymentMethodsComponent', () => {
  it('un lector de pantalla lee cada medio una sola vez', async () => {
    const page = await render(PaymentMethodsComponent, {}, {});
    const names = [...page.element.querySelectorAll('li:not([aria-hidden])')].map((item) =>
      item.textContent?.trim(),
    );

    expect(names).toEqual(['Mercado Pago', 'Stripe', 'PayPal']);
  });

  it('la cinta se puede detener y reanudar', async () => {
    const page = await render(PaymentMethodsComponent, {}, {});
    const button = page.element.querySelector('button');
    const belt = page.element.querySelector('ul');

    button?.click();
    await vi.waitFor(() => expect(belt?.classList).toContain('paused'));
    expect(button?.getAttribute('aria-label')).toBe('Reanudar el movimiento');

    button?.click();
    await vi.waitFor(() => expect(belt?.classList).not.toContain('paused'));
  });
});
