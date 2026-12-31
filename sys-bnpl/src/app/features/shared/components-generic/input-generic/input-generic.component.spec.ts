import { FormControl, Validators } from '@angular/forms';
import { render } from '../../../../testing.spec-helper';
import { InputGenericComponent } from './input-generic.component';

describe('InputGenericComponent', () => {
  it('muestra la ayuda y la cambia por el error al salir del campo', async () => {
    const control = new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d+$/)],
    });
    const page = await render(
      InputGenericComponent,
      { control, inputId: 'dato', label: 'Dato', help: 'Una ayuda.', error: 'Solo números.' },
      {},
    );
    const input = page.element.querySelector('input');
    expect(page.text()).toContain('Una ayuda.');

    input?.dispatchEvent(new Event('blur'));
    await vi.waitFor(() => expect(page.text()).toContain('Completa este dato.'));
    control.setValue('x');
    await vi.waitFor(() => expect(page.text()).toContain('Solo números.'));
    expect(input?.getAttribute('aria-invalid')).toBe('true');
    control.setValue('1');
    await vi.waitFor(() => expect(page.text()).toContain('Una ayuda.'));
  });
});
