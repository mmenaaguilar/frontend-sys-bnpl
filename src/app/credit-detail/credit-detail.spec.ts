import type { PaymentHistory } from '../core/api/api.models';
import type { BnplApi } from '../core/api/bnpl-api';
import { creditWith, order, render } from '../testing.spec-helper';
import { CreditDetail } from './credit-detail';

const active = creditWith('active', ['paid', 'pending', 'pending', 'pending']);
const pending = creditWith('pending', ['pending', 'pending', 'pending', 'pending']);
const openAttempt: PaymentHistory = { status: 'pending', hasOpenAttempt: true, entries: [] };

describe('CreditDetail', () => {
  const open = (api: Partial<BnplApi>) =>
    render(
      CreditDetail,
      { id: 'credit-1' },
      {
        getOrder: async () => ({ ...order, status: 'approved' }),
        getPayment: async () => undefined,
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
    expect(startPayment).toHaveBeenCalledWith('credit-1', 2);
    expect(page.go).toHaveBeenCalledWith('http://pay.test/2');
  });

  it('no da por pagada una cuota sin confirmar y consulta otra vez', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: true });
    const getCredit = vi.fn(async () => pending);
    const page = await open({
      getCredit,
      getPayment: async (_id, installment) => (installment === 1 ? openAttempt : undefined),
    });
    expect(page.text()).toContain('Esperando la confirmación');
    expect(page.text()).not.toContain('Compra aprobada');

    getCredit.mockResolvedValue(active);
    await vi.advanceTimersByTimeAsync(4_100);
    await vi.waitFor(() => expect(page.text()).toContain('Compra aprobada'));
  });

  it('explica un pago rechazado y permite intentarlo otra vez', async () => {
    const page = await open({
      getCredit: async () => pending,
      getPayment: async () => ({
        status: 'pending',
        hasOpenAttempt: false,
        entries: [{ type: 'attempt', status: 'rejected', reason: 'Fondos insuficientes.' }],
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
