import { render } from '../../../../testing.spec-helper';
import { MerchantStatusComponent } from './merchant-status.component';

describe('MerchantStatusComponent', () => {
  it('dice el estado y lo distingue por su tono', async () => {
    const page = await render(MerchantStatusComponent, { status: 'suspended' }, {});

    expect(page.element.querySelector('.danger')?.textContent).toBe('Suspendida');
  });
});
