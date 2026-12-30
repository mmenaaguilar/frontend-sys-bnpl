import { render } from '../../../testing.spec-helper';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  it('invita al cliente y le dice cuánto cuesta atrasarse', async () => {
    const page = await render(HomeComponent, {}, {});

    expect(page.text()).toContain('Paga en 4 cuotas');
    expect(page.element.querySelector('app-how-it-works')?.textContent).toContain('Cómo funciona');
    expect(page.element.querySelector('app-questions-generic')?.textContent).toContain('S/ 5.00');
    expect(page.text()).not.toContain('Cobra completo');
  });
});
