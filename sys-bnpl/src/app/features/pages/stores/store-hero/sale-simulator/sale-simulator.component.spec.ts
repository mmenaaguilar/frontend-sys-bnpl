import { render } from '../../../../../testing.spec-helper';
import { SaleSimulatorComponent } from './sale-simulator.component';

describe('SaleSimulatorComponent', () => {
  it('dice cuánto recibe la tienda del monto elegido, sin fijar un porcentaje', async () => {
    const page = await render(SaleSimulatorComponent, {}, {});
    const slider = page.element.querySelector('input')!;
    expect(page.text()).toContain('De una venta de S/ 300.00 recibes S/ 276.00');
    expect(page.text()).not.toContain('%');

    slider.value = '100';
    slider.dispatchEvent(new Event('input'));
    await vi.waitFor(() => expect(page.text()).toContain('S/ 92.00'));
  });
});
