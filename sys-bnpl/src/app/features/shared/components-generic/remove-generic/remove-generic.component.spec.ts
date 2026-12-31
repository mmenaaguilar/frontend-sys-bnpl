import { render } from '../../../../testing.spec-helper';
import { RemoveGenericComponent } from './remove-generic.component';

describe('RemoveGenericComponent', () => {
  it('avisa al pulsarlo, salvo mientras se envía algo', async () => {
    const page = await render(
      RemoveGenericComponent,
      { hint: 'Quitar', label: 'Quitar a Luis' },
      {},
    );
    const removed = vi.fn();
    page.component.removed.subscribe(removed);
    await page.click('Quitar a Luis');
    await page.set('isSending', true);
    await page.click('Quitar a Luis');

    expect(removed).toHaveBeenCalledOnce();
  });
});
