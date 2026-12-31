import { render } from '../../../../testing.spec-helper';
import { HowItWorksComponent } from './how-it-works.component';

describe('HowItWorksComponent', () => {
  it('explica la compra en orden', async () => {
    const page = await render(HowItWorksComponent, {}, {});
    const steps = [...page.element.querySelectorAll('h3')].map((step) => step.textContent);

    expect(steps).toHaveLength(3);
    expect(steps[0]).toContain('Elige sys-bnpl');
    expect(steps[2]).toContain('Paga la primera cuota');
  });
});
