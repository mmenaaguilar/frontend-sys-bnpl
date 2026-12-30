import { render } from '../../../../testing.spec-helper';
import { CostComponent } from './cost.component';

describe('CostComponent', () => {
  it('dice la mora y su tope', async () => {
    const page = await render(CostComponent, {}, {});

    expect(page.text()).toContain('S/ 5.00');
    expect(page.text()).toContain('S/ 15.00');
  });
});
