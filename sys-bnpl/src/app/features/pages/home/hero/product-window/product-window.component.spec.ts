import { render } from '../../../../../testing.spec-helper';
import { ProductWindowComponent } from './product-window.component';

describe('ProductWindowComponent', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('sin animaciones muestra la venta ya pagada', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const page = await render(ProductWindowComponent, {}, {});

    expect(page.text()).toContain('Datos de ejemplo');
    expect(page.text()).toContain('S/ 700.00');
    expect(page.text()).toContain('S/ 644.00');
    expect(page.text()).not.toContain('Esperando');
  });

  it('con animaciones, la venta llega y luego se paga', async () => {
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
    expect(page.text()).toContain('S/ 400.00');

    await vi.advanceTimersByTimeAsync(2_000);
    await vi.waitFor(() => expect(page.text()).toContain('Esperando la primera cuota'));
    expect(page.text()).toContain('S/ 400.00');

    await vi.advanceTimersByTimeAsync(2_000);
    await vi.waitFor(() => expect(page.text()).toContain('S/ 700.00'));
  });
});
