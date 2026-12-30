import { ApiError } from '../core/api/api-error';
import type { Portfolio } from '../core/api/api.models';
import type { BnplApi } from '../core/api/bnpl-api';
import { merchant, pen, render } from '../testing.spec-helper';
import { Admin } from './admin';

const portfolio: Portfolio = {
  activeCredits: 3,
  overdueCredits: 1,
  outstanding: pen(230_00),
  overdue: pen(80_00),
  commissions: pen(24_00),
  lateFees: pen(5_00),
  losses: pen(0),
  result: { type: 'profit', amount: pen(29_00) },
};

describe('Admin', () => {
  const open = (changeMerchantStatus: BnplApi['changeMerchantStatus']) =>
    render(
      Admin,
      {},
      {
        getPortfolio: async () => portfolio,
        getAllMerchants: async () => [merchant],
        changeMerchantStatus,
      },
    );

  it('muestra el resumen, aprueba una tienda y la suspende', async () => {
    const change = vi.fn(async (_id: string, action: 'activate' | 'suspend') => ({
      ...merchant,
      status: action === 'activate' ? ('active' as const) : ('suspended' as const),
    }));
    const page = await open(change);
    await vi.waitFor(() => expect(page.text()).toMatch(/Ganancia ?S\/ 29\.00/));

    await page.click('Aprobar Café Rosa');
    expect(change).toHaveBeenCalledWith('store-1', 'activate');
    await vi.waitFor(() => page.click('Suspender Café Rosa'));
    expect(change).toHaveBeenLastCalledWith('store-1', 'suspend');
    await vi.waitFor(() => expect(page.text()).toContain('Reactivar Café Rosa'));
  });

  it('si falla, lo explica y no cambia el estado', async () => {
    const page = await open(async () => {
      throw new ApiError('La tienda no existe.', 422);
    });
    await page.click('Aprobar Café Rosa');

    await vi.waitFor(() => expect(page.text()).toContain('La tienda no existe.'));
    expect(page.text()).toContain('Espera aprobación');
  });
});
