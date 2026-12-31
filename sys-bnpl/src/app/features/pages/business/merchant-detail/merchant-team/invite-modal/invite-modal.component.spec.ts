import { ApiError } from '@core/utils/api-error';
import { type Api, render } from '../../../../../../testing.spec-helper';
import { InviteModalComponent } from './invite-modal.component';

describe('InviteModalComponent', () => {
  const open = async (invite: Api['invite']) => {
    const page = await render(InviteModalComponent, { merchantId: 'store-1' }, { invite });
    const closed = vi.fn();
    const invited = vi.fn();
    page.component.closed.subscribe(closed);
    page.component.invited.subscribe(invited);
    const send = async (email: string) => {
      const field = page.element.querySelector<HTMLInputElement>('#collaborator');
      if (!field) throw new Error('No existe el campo del correo.');
      field.value = email;
      field.dispatchEvent(new Event('input'));
      await page.click('Crear invitación');
    };
    return { ...page, closed, invited, send };
  };

  it('invita por correo', async () => {
    const invite = vi.fn(async () => undefined);
    const page = await open(invite);
    await page.send('nora@example.com');

    expect(invite).toHaveBeenCalledWith('store-1', 'nora@example.com');
    await vi.waitFor(() => expect(page.invited).toHaveBeenCalledOnce());
    expect(page.text()).toContain('Copia el enlace');
  });

  it('no envía un correo mal escrito', async () => {
    const invite = vi.fn(async () => undefined);
    const page = await open(invite);
    await page.send('');
    expect(page.text()).toContain('Completa este dato.');
    await page.send('nora');

    expect(page.text()).toContain('Escribe un correo válido.');
    expect(invite).not.toHaveBeenCalled();
  });

  it('si falla, muestra el error dentro del modal y no se cierra', async () => {
    const page = await open(async () => {
      throw new ApiError('Ya es colaborador.', 422);
    });
    await page.send('luis@example.com');

    await vi.waitFor(() =>
      expect(page.element.querySelector('dialog')?.textContent).toContain('Ya es colaborador.'),
    );
    expect(page.invited).not.toHaveBeenCalled();
  });

  it('se cierra sin invitar a nadie', async () => {
    const invite = vi.fn(async () => undefined);
    const page = await open(invite);
    await page.click('Cancelar');

    expect(page.closed).toHaveBeenCalledOnce();
    expect(invite).not.toHaveBeenCalled();
  });
});
