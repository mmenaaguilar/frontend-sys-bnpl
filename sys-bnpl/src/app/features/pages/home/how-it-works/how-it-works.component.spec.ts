import { render } from '../../../../testing.spec-helper';
import { HowItWorksComponent } from './how-it-works.component';

describe('HowItWorksComponent', () => {
  it('explica la compra en orden', async () => {
    const page = await render(HowItWorksComponent, {}, {});

    const steps = [...page.element.querySelectorAll('li strong')].map((step) => step.textContent);
    expect(steps[0]).toContain('Elige sys-bnpl');
    expect(steps.at(-1)).toContain('cada 15 días');
  });
});
