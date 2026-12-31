import { pen, render } from '../../../../../testing.spec-helper';
import { MerchantSalesComponent } from './merchant-sales.component';

describe('MerchantSalesComponent', () => {
  it('muestra el dinero, la comisión y los pedidos', async () => {
    const { text } = await render(
      MerchantSalesComponent,
      { merchantId: 'store-1' },
      {
        getMerchantActivity: async () => ({
          commissionPercent: 8,
          totals: { sales: pen(300_00), returns: pen(0), commission: pen(24_00), net: pen(276_00) },
        }),
        getMerchantOrders: async () => ({ orders: [], total: 0 }),
      },
    );

    await vi.waitFor(() => expect(text()).toMatch(/Recibiste ?S\/ 276\.00/));
    expect(text()).toContain('(8 %)');
    await vi.waitFor(() => expect(text()).toContain('Hoy todavía no hay pedidos.'));
  });
});
