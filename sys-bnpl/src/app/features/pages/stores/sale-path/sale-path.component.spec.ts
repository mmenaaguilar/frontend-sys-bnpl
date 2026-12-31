import { render } from '../../../../testing.spec-helper';
import { SalePathComponent } from './sale-path.component';

describe('SalePathComponent', () => {
  it('cuenta la venta en orden', async () => {
    const page = await render(SalePathComponent, {}, {});

    const steps = [...page.element.querySelectorAll('li strong')].map((step) => step.textContent);
    expect(steps).toHaveLength(4);
    expect(steps[0]).toContain('crea el pedido');
    expect(steps[3]).toContain('Entregas');
  });
});
