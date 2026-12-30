import { render } from '../../../../testing.spec-helper';
import { ConfirmGenericComponent } from './confirm-generic.component';

describe('ConfirmGenericComponent', () => {
  it('avisa las consecuencias y distingue aceptar de rechazar', async () => {
    const page = await render(
      ConfirmGenericComponent,
      { warning: 'No se puede deshacer.', accept: 'Sí, borrar', reject: 'No borrar' },
      {},
    );
    const answers: string[] = [];
    page.component.accepted.subscribe(() => answers.push('sí'));
    page.component.rejected.subscribe(() => answers.push('no'));
    expect(page.text()).toContain('No se puede deshacer.');
    await page.click('No borrar');
    await page.click('Sí, borrar');

    expect(answers).toEqual(['no', 'sí']);
  });
});
