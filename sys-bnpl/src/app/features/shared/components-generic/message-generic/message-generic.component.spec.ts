import { render } from '../../../../testing.spec-helper';
import { MessageGenericComponent } from './message-generic.component';

describe('MessageGenericComponent', () => {
  afterEach(() => vi.useRealTimers());

  const open = async (type: 'success' | 'danger') => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const page = await render(MessageGenericComponent, { message: { type, text: 'Listo.' } }, {});
    const closed = vi.fn();
    page.component.closed.subscribe(closed);
    return { page, closed };
  };

  it('se cierra solo, salvo con el mouse encima', async () => {
    const { page, closed } = await open('success');
    expect(page.element.getAttribute('aria-live')).toBe('polite');
    expect(page.element.querySelector('p')?.textContent).toBe('Listo.');

    page.element.dispatchEvent(new Event('mouseenter'));
    await vi.advanceTimersByTimeAsync(8_000);
    expect(closed).not.toHaveBeenCalled();

    page.element.dispatchEvent(new Event('mouseleave'));
    await vi.advanceTimersByTimeAsync(5_100);
    expect(closed).toHaveBeenCalledOnce();
  });

  it('un error dura más y se puede cerrar antes', async () => {
    const { page, closed } = await open('danger');
    expect(page.element.querySelector('.danger')).not.toBeNull();
    page.element.querySelector('button')!.click();
    expect(closed).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(6_000);
    expect(closed).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(2_100);
    expect(closed).toHaveBeenCalledTimes(2);
  });
});
