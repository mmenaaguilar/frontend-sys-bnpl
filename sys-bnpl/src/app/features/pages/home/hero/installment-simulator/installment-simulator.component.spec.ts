import { render } from '../../../../../testing.spec-helper';
import { InstallmentSimulatorComponent } from './installment-simulator.component';

describe('InstallmentSimulatorComponent', () => {
  it('reparte el precio elegido en 4 cuotas, desde hoy', async () => {
    const page = await render(InstallmentSimulatorComponent, {}, {});
    const slider = page.element.querySelector('input')!;
    expect(page.text()).toContain('S/ 60.00');

    slider.value = '100';
    slider.dispatchEvent(new Event('input'));
    await vi.waitFor(() => expect(page.text()).toContain('S/ 100.00'));
    const installments = [...page.element.querySelectorAll('li')].map((item) => item.textContent);
    expect(installments).toHaveLength(4);
    expect(installments.every((item) => item?.includes('25.00'))).toBe(true);
    expect(installments[0]).toContain('Hoy');
  });
});
