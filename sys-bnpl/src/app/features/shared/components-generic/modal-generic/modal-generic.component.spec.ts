import { render } from '../../../../testing.spec-helper';
import { ModalGenericComponent } from './modal-generic.component';

describe('ModalGenericComponent', () => {
  const open = async (isClosable: boolean) => {
    const page = await render(ModalGenericComponent, { title: 'Prueba', isClosable }, {});
    const dismissed = vi.fn();
    page.component.dismissed.subscribe(dismissed);
    const dialog = page.element.querySelector('dialog');
    const escape = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    return { ...page, dialog, dismissed, escape };
  };

  it('se abre sola y avisa cuando piden cerrarla', async () => {
    const { dialog, dismissed, element, escape } = await open(true);
    expect(dialog?.open).toBe(true);

    element.querySelector<HTMLElement>('[aria-label=Cerrar]')?.click();
    dialog?.dispatchEvent(escape);
    expect(dismissed).toHaveBeenCalledTimes(2);
    expect(dialog?.open).toBe(true);
  });

  it('si no se puede cerrar, ignora Escape', async () => {
    const { dialog, dismissed, element, escape } = await open(false);
    dialog?.dispatchEvent(escape);

    expect(element.querySelector('[aria-label=Cerrar]')).toBeNull();
    expect(escape.defaultPrevented).toBe(true);
    expect(dismissed).not.toHaveBeenCalled();
  });

  it('el botón principal avisa, o envía el formulario del contenido', async () => {
    const page = await render(ModalGenericComponent, { title: 'Prueba', accept: 'Aceptar' }, {});
    const accepted = vi.fn();
    const cancelled = vi.fn();
    page.component.accepted.subscribe(accepted);
    page.component.cancelled.subscribe(cancelled);
    await page.click('Aceptar');
    await page.click('Cerrar');
    expect(accepted).toHaveBeenCalledOnce();
    expect(cancelled).toHaveBeenCalledOnce();

    await page.set('form', 'datos');
    await page.click('Aceptar');
    expect(accepted).toHaveBeenCalledOnce();
    expect(page.element.querySelector('footer [type=submit]')?.getAttribute('form')).toBe('datos');
  });
});
