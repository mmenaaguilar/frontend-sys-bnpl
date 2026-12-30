import type { PaymentHistory } from '@core/models/payment.model';
import { type Api, creditWith, order, render } from '../../../../testing.spec-helper';
import { CreditDetailComponent } from './credit-detail.component';

const active = creditWith('active', ['paid', 'pending', 'pending', 'pending']);
const pending = creditWith('pending', ['pending', 'pending', 'pending', 'pending']);
const openAttempt: PaymentHistory = {
  reference: 'installment:credit-1:1',
  status: 'pending',
  hasOpenAttempt: true,
  entries: [],
};
const waiting = { ...pending, nextPayment: openAttempt };

describe('CreditDetailComponent', () => {
  const open = (api: Partial<Api>) =>
    render(
      CreditDetailComponent,
      { id: 'credit-1' },
      {
        getOrder: async () => ({ ...order, status: 'approved' }),
        verifyPayment: async () => undefined,
        getPaymentMethods: async () => ['simulated', 'mercado-pago'],
        ...api,
      },
    );

  afterEach(() => {
    vi.useRealTimers();
  });

  it('compra aprobada: vuelve a la tienda o paga la cuota siguiente', async () => {
    const startPayment = vi.fn(async () => ({
      status: 'ready' as const,
      paymentUrl: 'http://pay.test/2',
    }));
    const page = await open({ getCredit: async () => active, startPayment });

    expect(page.text()).toContain('Compra aprobada');
    expect(page.text()).toContain('Volver a Zapatería Andina');
    await page.click('Pagar la cuota 2');
    expect(startPayment).toHaveBeenCalledWith('credit-1', 2, 'simulated');
    expect(page.go).toHaveBeenCalledWith('http://pay.test/2');
  });

  it('no da por pagada una cuota sin confirmar ni consulta en bucle', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval'], shouldAdvanceTime: true });
    const verifyPayment = vi.fn(async () => undefined);
    const page = await open({ getCredit: async () => waiting, verifyPayment });
    expect(page.text()).toContain('Esperando la confirmación');
    expect(page.text()).not.toContain('Compra aprobada');

    await vi.advanceTimersByTimeAsync(60_000);
    expect(verifyPayment).toHaveBeenCalledTimes(1);
  });

  it('al volver confirma un pago cuyo aviso se perdió', async () => {
    const getCredit = vi.fn(async () => active).mockResolvedValueOnce(waiting);
    const verifyPayment = vi.fn(async () => undefined);
    const page = await open({ getCredit, verifyPayment });

    expect(verifyPayment).toHaveBeenCalledWith('installment:credit-1:1');
    expect(page.text()).toContain('Compra aprobada');
  });

  it('un pago abierto continúa con su mismo medio', async () => {
    const startPayment = vi.fn(async () => ({
      status: 'ready' as const,
      paymentUrl: 'http://pay.test/1',
    }));
    const entries = [{ type: 'attempt', method: 'mercado-pago', status: 'processing' }] as const;
    const page = await open({
      getCredit: async () => ({ ...pending, nextPayment: { ...openAttempt, entries } }),
      startPayment,
    });

    expect(page.element.querySelector('input[type=radio]')).toBeNull();
    await page.click('Volver al pago abierto');
    expect(startPayment).toHaveBeenCalledWith('credit-1', 1, 'mercado-pago');
  });

  it('sin un pago en espera no consulta a la pasarela', async () => {
    const verifyPayment = vi.fn(async () => undefined);
    await open({ getCredit: async () => active, verifyPayment });

    expect(verifyPayment).not.toHaveBeenCalled();
  });

  it('si no se puede verificar, muestra la compra en espera', async () => {
    const page = await open({
      getCredit: async () => waiting,
      verifyPayment: () => Promise.reject(new Error('fallo')),
    });

    expect(page.text()).toContain('Esperando la confirmación');
  });

  it('explica un pago rechazado y permite intentarlo otra vez', async () => {
    const page = await open({
      getCredit: async () => ({
        ...pending,
        nextPayment: {
          ...openAttempt,
          hasOpenAttempt: false,
          entries: [
            {
              type: 'attempt',
              method: 'mercado-pago',
              status: 'rejected',
              reason: 'Fondos insuficientes.',
            },
          ],
        },
      }),
    });

    expect(page.text()).toContain('El pago no se completó');
    expect(page.text()).toContain('Fondos insuficientes.');
    expect(page.text()).toContain('Pagar la cuota 1');
  });

  it.each([
    ['paid', 'paid', 'Terminaste de pagar'],
    ['returned', 'cancelled', 'Compra devuelta'],
    ['cancelled', 'cancelled', 'Compra anulada'],
  ] as const)('una compra %s no ofrece pagar', async (status, installment, title) => {
    const page = await open({
      getCredit: async () =>
        creditWith(status, [installment, installment, installment, installment]),
    });

    expect(page.text()).toContain(title);
    expect(page.element.querySelector('button')).toBeNull();
  });
});
