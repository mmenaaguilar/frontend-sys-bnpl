import { render } from '../../../../testing.spec-helper';
import { FeedbackGenericComponent } from './feedback-generic.component';

describe('FeedbackGenericComponent', () => {
  it('anuncia lo que salió bien o mal, y sin nada queda vacío', async () => {
    const page = await render(FeedbackGenericComponent, {}, {});
    expect(page.element.getAttribute('aria-live')).toBe('polite');
    expect(page.text().trim()).toBe('');

    await page.set('notice', 'Guardado.');
    expect(page.element.querySelector('.success')?.textContent).toBe('Guardado.');
    await page.set('problem', 'No se pudo.');
    expect(page.element.querySelector('.danger')?.textContent).toBe('No se pudo.');
  });
});
