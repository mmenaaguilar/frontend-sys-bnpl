import type { MerchantActivity, MerchantOrder } from '@core/models/merchant.model';
import { type Api, pen, render } from '../../../../../testing.spec-helper';
import { MerchantSalesComponent } from './merchant-sales.component';

const sold: MerchantOrder = {
  id: 'order-1',
  merchantOrderId: 'A-1',
  description: 'Cafetera',
  status: 'approved',
  createdAt: '2026-01-10T12:00:00Z',
  amount: pen(300_00),
  commission: pen(24_00),
  net: pen(276_00),
  notice: { id: 'notice-1', status: 'failed', failures: 10 },
};
const activity: MerchantActivity = {
  commissionPercent: 8,
  totals: { sales: pen(300_00), returns: pen(0), commission: pen(24_00), net: pen(276_00) },
  orders: [sold],
};

describe('MerchantSalesComponent', () => {
  const open = (api: Partial<Api> = {}) =>
    render(
      MerchantSalesComponent,
      { merchantId: 'store-1' },
      { getMerchantActivity: async () => activity, ...api },
    );

  it('muestra el dinero, la comisión y los pedidos', async () => {
    const { text } = await open();

    await vi.waitFor(() => expect(text()).toMatch(/Recibiste ?S\/ 276\.00/));
    expect(text()).toContain('(8 %)');
    expect(text()).toContain('Pagado: ya puedes entregarlo');
  });

  it('reenvía un aviso que no llegó', async () => {
    const resendNotice = vi.fn(async () => undefined);
    const page = await open({ resendNotice });
    await vi.waitFor(() => expect(page.text()).toContain('Intentos fallidos: 10'));
    await page.click('Reenviar aviso');

    expect(resendNotice).toHaveBeenCalledWith('store-1', 'notice-1');
  });
});
