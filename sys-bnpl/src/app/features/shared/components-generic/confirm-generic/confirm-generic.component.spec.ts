import { render } from '../../../../testing.spec-helper';
import { ConfirmGenericComponent } from './confirm-generic.component';

describe('ConfirmGenericComponent', () => {
  const open = async (isSending: boolean) => {
    const inputs = { title: '¿Borrar la tienda?', accept: 'Sí, borrarla', isSending };
    const page = await render(ConfirmGenericComponent, inputs, {});
    const answers: string[] = [];
    page.component.accepted.subscribe(() => answers.push('sí'));
    page.component.rejected.subscribe(() => answers.push('no'));
    const escape = () =>
      page.element
        .querySelector('dialog')
        ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    return { ...page, answers, escape };
  };

  it('pregunta en una ventana y distingue confirmar de cancelar', async () => {
    const page = await open(false);
    expect(page.element.querySelector('dialog[role=alertdialog]')?.textContent).toContain(
      '¿Borrar la tienda?',
    );
    await page.click('Sí, borrarla');
    await page.click('Cancelar');
    page.element.querySelector<HTMLElement>('[aria-label=Cerrar]')?.click();
    page.escape();

    expect(page.answers).toEqual(['sí', 'no', 'no', 'no']);
  });

  it('mientras envía, no se puede cerrar ni confirmar otra vez', async () => {
    const page = await open(true);
    await page.click('Sí, borrarla');
    await page.click('Cancelar');
    page.escape();

    expect(page.element.querySelector('[aria-label=Cerrar]')).toBeNull();
    expect(page.answers).toEqual([]);
  });
});
