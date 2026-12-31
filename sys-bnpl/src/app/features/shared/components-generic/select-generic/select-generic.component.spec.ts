import { render } from '../../../../testing.spec-helper';
import { SelectGenericComponent } from './select-generic.component';

describe('SelectGenericComponent', () => {
  it('muestra la elegida y permite elegir otra', async () => {
    const page = await render(
      SelectGenericComponent,
      {
        selectId: 'dato',
        label: 'Dato',
        value: 'a',
        options: [
          { value: 'a', label: 'Primera' },
          { value: 'b', label: 'Segunda' },
        ],
      },
      {},
    );
    expect(page.element.querySelector('label')?.htmlFor).toBe(
      page.element.querySelector('input')?.id,
    );
    await vi.waitFor(() =>
      expect(page.element.querySelector('.ng-value')?.textContent).toContain('Primera'),
    );

    await page.choose('Segunda');
    expect(page.component.value()).toBe('b');
  });
});
