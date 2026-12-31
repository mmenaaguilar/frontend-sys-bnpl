import { ApiError } from '@core/utils/api-error';
import { render } from '../../../../testing.spec-helper';
import { StateGenericComponent } from './state-generic.component';

describe('StateGenericComponent', () => {
  it('avisa que carga y, si falla, explica por qué y deja reintentar', async () => {
    const page = await render(StateGenericComponent, { loading: 'Cargando…' }, {});
    expect(page.element.querySelector('[role=status]')?.textContent).toBe('Cargando…');

    const retry = vi.fn();
    page.component.retry.subscribe(retry);
    await page.set('error', new ApiError('Ya no existe.', 404));
    expect(page.element.querySelector('[role=alert]')?.textContent).toBe('Ya no existe.');
    await page.click('Reintentar');
    expect(retry).toHaveBeenCalledOnce();

    await page.set('title', 'No pudimos abrirla');
    expect(page.element.querySelector('h1')?.textContent).toBe('No pudimos abrirla');
  });
});
