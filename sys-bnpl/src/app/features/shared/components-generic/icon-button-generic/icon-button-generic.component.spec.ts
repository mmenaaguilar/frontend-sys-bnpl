import { render } from '../../../../testing.spec-helper';
import { IconButtonGenericComponent } from './icon-button-generic.component';

describe('IconButtonGenericComponent', () => {
  it('dice qué hace y avisa al pulsarlo, salvo mientras se envía algo', async () => {
    const page = await render(
      IconButtonGenericComponent,
      { icon: 'trash', hint: 'Quitar', label: 'Quitar a Luis' },
      {},
    );
    const pressed = vi.fn();
    page.component.pressed.subscribe(pressed);
    expect(page.element.querySelector('button')?.title).toBe('Quitar');
    await page.click('Quitar a Luis');
    await page.set('isSending', true);
    await page.click('Quitar a Luis');

    expect(pressed).toHaveBeenCalledOnce();
  });
});
