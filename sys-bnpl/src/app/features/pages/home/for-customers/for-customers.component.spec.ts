import { render } from '../../../../testing.spec-helper';
import { ForCustomersComponent } from './for-customers.component';

describe('ForCustomersComponent', () => {
  it('dice cuánto cuesta atrasarse y con qué cupo se empieza', async () => {
    const page = await render(ForCustomersComponent, {}, {});

    expect(page.text()).toContain('S/ 5.00 por cuota');
    expect(page.text()).toContain('S/ 15.00 por compra');
    expect(page.text()).toContain('un cupo de S/ 300.00');
  });
});
