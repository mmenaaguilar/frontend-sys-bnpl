import { render } from '../../../testing.spec-helper';
import { ThemeToggleComponent } from './theme-toggle.component';

describe('ThemeToggleComponent', () => {
  it('dice a qué modo cambia', async () => {
    const page = await render(ThemeToggleComponent, {}, {});
    const button = page.element.querySelector('button');
    expect(button?.getAttribute('aria-label')).toBe('Cambiar a modo noche');

    button?.click();
    await vi.waitFor(() => expect(button?.getAttribute('aria-label')).toBe('Cambiar a modo luz'));
    button?.click();
  });
});
