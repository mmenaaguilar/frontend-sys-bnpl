import type { SimulatedCharge } from '@core/models/payment.model';
import { pen, render } from '../../../testing.spec-helper';
import { SimulatedGatewayComponent } from './simulated-gateway.component';

const charge: SimulatedCharge = {
  amount: pen(75_00),
  status: 'pending',
  returnUrl: 'http://localhost:4200/credits/1',
};

describe('SimulatedGatewayComponent', () => {
  const open = (status: SimulatedCharge['status'] = 'pending') => {
    const resolveSimulatedCharge = vi.fn(async () => charge);
    return render(
      SimulatedGatewayComponent,
      { code: 'code-1' },
      { getSimulatedCharge: async () => ({ ...charge, status }), resolveSimulatedCharge },
    ).then((page) => ({ ...page, resolveSimulatedCharge }));
  };

  it('paga con el aviso elegido y vuelve a sys-bnpl', async () => {
    const page = await open();
    await page.click('Se pierde');
    await page.click('Pagar S/ 75.00');

    expect(page.resolveSimulatedCharge).toHaveBeenCalledWith('code-1', 'approved', 0);
    expect(page.go).toHaveBeenCalledWith(charge.returnUrl);
  });

  it('simula un rechazo', async () => {
    const page = await open();
    await page.click('rechazo');

    expect(page.resolveSimulatedCharge).toHaveBeenCalledWith('code-1', 'rejected', 1);
  });

  it('un cobro terminado no se paga otra vez', async () => {
    const page = await open('approved');

    expect(page.element.querySelector('button')).toBeNull();
    expect(page.text()).toContain('ya terminó');
  });
});
