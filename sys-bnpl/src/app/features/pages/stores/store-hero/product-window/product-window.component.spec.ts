import { render } from '../../../../../testing.spec-helper';
import { ProductWindowComponent } from './product-window.component';

describe('ProductWindowComponent', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('sin animaciones muestra las ventas ya pagadas', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const page = await render(ProductWindowComponent, {}, {});

    expect(page.text()).toContain('Datos de ejemplo');
    expect(page.text()).toContain('S/ 700.00');
    expect(page.text()).toContain('S/ 644.00');
    expect(page.text()).not.toContain('Esperando');
  });

  it('con animaciones, siguen llegando ventas y se pagan', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(enter: (entries: { isIntersecting: boolean }[]) => void) {
          setTimeout(() => enter([{ isIntersecting: true }]), 100);
        }
        observe() {}
        disconnect() {}
      },
    );
    const page = await render(ProductWindowComponent, {}, {});
    const orders = () => page.element.querySelectorAll('.order');
    await vi.advanceTimersByTimeAsync(2_200);
    await vi.waitFor(() => expect(page.text()).toContain('Esperando la primera cuota'));
    expect(page.text()).toContain('Bolsa de dormir');
    expect(page.text()).toContain('S/ 700.00');
    expect(orders()).toHaveLength(3);

    await vi.advanceTimersByTimeAsync(2_000);
    await vi.waitFor(() => expect(page.text()).toContain('S/ 880.00'));

    const panel = page.element.querySelector('.window')!;
    panel.dispatchEvent(new Event('mouseenter'));
    await vi.advanceTimersByTimeAsync(6_000);
    expect(page.text()).toContain('S/ 880.00');
    expect(page.text()).not.toContain('Bastones de caminata');

    panel.dispatchEvent(new Event('mouseleave'));
    await vi.advanceTimersByTimeAsync(2_000);
    await vi.waitFor(() => expect(page.text()).toContain('Bastones de caminata'));
  });
});
