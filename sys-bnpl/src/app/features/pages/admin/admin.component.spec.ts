import type { Portfolio } from '@core/models/portfolio.model';
import { merchant, pen, render } from '../../../testing.spec-helper';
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
  it('muestra el resumen del negocio y las tiendas', async () => {
    const page = await render(
      AdminComponent,
      {},
      { getPortfolio: async () => portfolio, getAllMerchants: async () => [merchant] },
    );

    await vi.waitFor(() => expect(page.text()).toMatch(/Ganancia ?S\/ 29\.00/));
    await vi.waitFor(() => expect(page.text()).toContain('Aprobar Café Rosa'));
  });
});
