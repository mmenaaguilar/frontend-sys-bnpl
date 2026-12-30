import { render } from '../../../../testing.spec-helper';
import { CreditLimitComponent } from './credit-limit.component';

describe('CreditLimitComponent', () => {
  it('muestra desde qué cupo se empieza y hasta dónde llega', async () => {
    const page = await render(CreditLimitComponent, {}, {});

    const levels = [...page.element.querySelectorAll('li')].map((level) => level.textContent);
    expect(levels[0]).toContain('S/ 300.00');
    expect(levels.at(-1)).toContain('S/ 600.00');
  });
});
