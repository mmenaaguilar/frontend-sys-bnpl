import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ApiError } from '@core/utils/api-error';
import { type Api, creditWith, order, pen, quote, render } from '../../../../testing.spec-helper';
import { CheckoutComponent } from './checkout.component';

const pendingCredit = creditWith('pending', ['pending', 'pending', 'pending', 'pending']);

describe('CheckoutComponent', () => {
  const open = (api: Partial<Api> = {}) =>
    render(
      CheckoutComponent,
      { orderId: order.id },
      {
        getOrder: async () => order,
        findCredit: async () => undefined,
        getQuote: async () => quote,
        getCredit: async () => pendingCredit,
        getPaymentMethods: async () => ['simulated', 'mercado-pago'],
        createCredit: async () => ({ creditId: 'credit-1' }),
        startPayment: async () => ({ status: 'ready', paymentUrl: 'http://pay.test/1' }),
        ...api,
      },
    );
  const payButton = (element: HTMLElement) =>
    element.querySelector<HTMLButtonElement>('button.button')!;

  it('muestra las condiciones y exige aceptarlas antes de pagar', async () => {
    const startPayment = vi.fn(async () => ({
      status: 'ready' as const,
      paymentUrl: 'http://pay.test/1',
    }));
    const page = await open({ startPayment });
    expect(page.text()).toContain('Paga S/ 300.00 en 4 cuotas');
    expect(page.text()).toContain('S/ 5.00');
    expect(payButton(page.element).disabled).toBe(true);

    await page.click('Acepto');
    await page.click('Pagar S/ 75.00');
    expect(startPayment).toHaveBeenCalledWith('credit-1', 1, 'simulated');
    expect(page.go).toHaveBeenCalledWith('http://pay.test/1');
  });

  it('paga con el medio elegido', async () => {
    const startPayment = vi.fn(async () => ({ status: 'uncertain' as const }));
    const page = await open({ startPayment });
    await page.click('Mercado Pago');
    await page.click('Acepto');
    await page.click('Pagar S/ 75.00');

    expect(startPayment).toHaveBeenCalledWith('credit-1', 1, 'mercado-pago');
  });

  it('antes de volver a la tienda pregunta si quiere cancelar', async () => {
    const page = await open();
    await page.click('Mercado Pago');
    await page.click('Cancelar compra');
    expect(page.text()).toContain('No te haremos ningún cobro.');
    await page.click('Seguir comprando');
    expect(page.element.querySelector('dialog')).toBeNull();
    expect(page.go).not.toHaveBeenCalled();
    expect(page.element.querySelector<HTMLInputElement>('[value=mercado-pago]')?.checked).toBe(
      true,
    );

    await page.click('Cancelar compra');
    await page.click('Sí, cancelar');
    expect(page.go).toHaveBeenCalledWith(order.returnUrl);
  });

  it('explica un rechazo y ofrece volver a la tienda', async () => {
    const page = await open({
      getQuote: async () => ({
        ...quote,
        assessment: { approved: false, availableLimit: pen(100_00), reason: 'limit-exceeded' },
      }),
    });

    expect(page.text()).toContain('supera tu cupo');
    expect(page.text()).toContain('S/ 100.00');
    expect(page.element.querySelector('a')?.href).toBe(order.returnUrl);
  });

  it('retoma una compra aceptada sin pedir aceptar otra vez', async () => {
    const page = await open({
      findCredit: async () => pendingCredit,
    });

    expect(page.element.querySelector('input[type=checkbox]')).toBeNull();
    expect(payButton(page.element).disabled).toBe(false);
  });

  it('si ya hay un pago abierto, lleva a la compra', async () => {
    await open({
      findCredit: async () => pendingCredit,
      getCredit: async () => ({
        ...pendingCredit,
        nextPayment: {
          reference: 'installment:credit-1:1',
          status: 'pending',
          hasOpenAttempt: true,
          entries: [],
        },
      }),
    });

    expect(TestBed.inject(Router).url).toBe('/credits/credit-1');
  });

  it('lleva a la compra si ya se pagó la primera cuota', async () => {
    const page = await open({
      findCredit: async () => creditWith('active', ['paid', 'pending', 'pending', 'pending']),
    });

    expect(page.text()).not.toContain('Pagar');
    expect(TestBed.inject(Router).url).toBe('/credits/credit-1');
  });

  it('muestra el error y permite reintentar', async () => {
    const page = await open({
      createCredit: async () => {
        throw new ApiError('El pedido no está disponible.', 422);
      },
    });
    await page.click('Acepto');
    await page.click('Pagar');

    expect(page.text()).toContain('El pedido no está disponible.');
    expect(payButton(page.element).disabled).toBe(false);
  });

  it('un pedido terminado o inexistente no se puede pagar', async () => {
    const page = await open({ getOrder: async () => ({ ...order, status: 'cancelled' }) });
    expect(page.text()).toContain('ya no está disponible');
    TestBed.resetTestingModule();

    const missing = await open({
      getOrder: async () => {
        throw new ApiError('El pedido no existe.', 404);
      },
    });
    expect(missing.text()).toContain('El pedido no existe.');
  });
});
