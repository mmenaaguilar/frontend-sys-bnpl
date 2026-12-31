import type { FormField } from '@core/models/form-field.model';
import { render } from '../../../../testing.spec-helper';
import { FormGenericComponent } from './form-generic.component';

const fields: FormField[] = [
  { id: 'name', label: 'Nombre', value: 'Ana', maxlength: 60, help: 'Como en tu DNI.' },
  { id: 'notes', label: 'Notas', value: 'a\nb', rows: 3 },
];

describe('FormGenericComponent', () => {
  const open = (inputs: Record<string, unknown> = {}) =>
    render(FormGenericComponent, { fields, action: 'Guardar', ...inputs }, {});

  it('une cada campo con su etiqueta y su ayuda', async () => {
    const { element } = await open();
    const name = element.querySelector('input');

    expect(name?.labels?.[0].textContent).toBe('Nombre');
    expect(name?.getAttribute('maxlength')).toBe('60');
    expect(name?.required).toBe(true);
    const help = element.querySelector(`#${name?.getAttribute('aria-describedby')}`);
    expect(help?.textContent).toBe('Como en tu DNI.');
    expect(element.querySelector('textarea')?.hasAttribute('aria-describedby')).toBe(false);
  });

  it('envía lo escrito y se puede limpiar', async () => {
    const page = await open();
    const send = vi.fn();
    page.component.send.subscribe(send);
    await page.click('Guardar');
    expect(send).toHaveBeenCalledWith({ name: 'Ana', notes: 'a\nb' });

    page.component.clear();
    expect(page.component.values()).toEqual({ name: '', notes: '' });
  });

  it('muestra y oculta la contraseña sin enviarla ni perderla', async () => {
    const page = await open({
      fields: [{ id: 'password', label: 'Contraseña', type: 'password', value: 'secreta' }],
    });
    const send = vi.fn();
    page.component.send.subscribe(send);
    const type = () => page.element.querySelector('input')?.type;
    expect(type()).toBe('password');

    await page.click('Mostrar contraseña');
    expect(type()).toBe('text');
    expect(page.component.values()).toEqual({ password: 'secreta' });

    await page.click('Ocultar contraseña');
    expect(type()).toBe('password');
    expect(send).not.toHaveBeenCalled();
  });

  it('no se envía con un campo vacío ni mientras se envía', async () => {
    const page = await open({ fields: [{ id: 'name', label: 'Nombre' }] });
    const send = vi.fn();
    page.component.send.subscribe(send);
    await page.click('Guardar');
    expect(send).not.toHaveBeenCalled();

    await page.set('isSending', true);
    expect(page.element.querySelector('button')?.disabled).toBe(true);
  });
});
