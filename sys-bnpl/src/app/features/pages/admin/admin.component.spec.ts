import type { Portfolio } from '@core/models/portfolio.model';
import { ApiError } from '@core/utils/api-error';
import { type Api, merchant, pen, render } from '../../../testing.spec-helper';
import { AdminComponent } from './admin.component';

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

describe('AdminComponent', () => {
  const open = (changeMerchantStatus: Api['changeMerchantStatus']) =>
    render(
      AdminComponent,
      {},
      {
        getPortfolio: async () => portfolio,
        getAllMerchants: async () => [merchant],
        changeMerchantStatus,
      },
    );

  it('muestra el resumen, aprueba una tienda y la suspende solo si lo confirma', async () => {
    const change = vi.fn(async (_id: string, action: 'activate' | 'suspend') => ({
      ...merchant,
      status: action === 'activate' ? ('active' as const) : ('suspended' as const),
    }));
    const page = await open(change);
    await vi.waitFor(() => expect(page.text()).toMatch(/Ganancia ?S\/ 29\.00/));

    await page.click('Aprobar Café Rosa');
    expect(change).toHaveBeenCalledWith('store-1', 'activate');
    await vi.waitFor(() => page.click('Suspender Café Rosa'));
    expect(change).toHaveBeenCalledTimes(1);
    await page.click('Sí, suspenderla');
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

  it('filtra las tiendas por su estado y pone primero las que esperan', async () => {
    const page = await render(
      AdminComponent,
      {},
      {
        getPortfolio: async () => portfolio,
        getAllMerchants: async () => [
          { ...merchant, id: 'a', name: 'Activa Uno', status: 'active' },
          merchant,
        ],
      },
    );
    const names = () =>
      [...page.element.querySelectorAll('li strong')].map((name) => name.textContent);
    await vi.waitFor(() => expect(names()).toEqual(['Café Rosa', 'Activa Uno']));

    await page.click('Activas');
    expect(names()).toEqual(['Activa Uno']);
    await page.click('Suspendidas');
    expect(page.text()).toContain('No hay tiendas en este grupo.');
  });
});
