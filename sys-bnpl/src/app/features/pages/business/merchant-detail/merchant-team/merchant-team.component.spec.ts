import type { Team } from '@core/models/merchant.model';
import { type Api, render } from '../../../../../testing.spec-helper';
import { MerchantTeamComponent } from './merchant-team.component';

describe('MerchantTeamComponent', () => {
  const open = (api: Partial<Api> = {}) =>
    render(
      MerchantTeamComponent,
      { merchantId: 'store-1' },
      {
        getTeam: async () => ({
          collaborators: [
            {
              accountId: 'luis',
              email: 'luis@example.com',
              name: 'Luis',
              addedAt: '2026-01-10T12:00:00Z',
            },
          ],
          invitations: [{ id: 'i-1', email: 'ana@example.com', expiresAt: '2026-01-17T12:00:00Z' }],
        }),
        ...api,
      },
    );

  it('copia el enlace de una invitación, y si no puede lo muestra', async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const link = `${location.origin}/invitations/i-1`;
    const page = await open();
    await vi.waitFor(() => page.click('Copiar enlace para ana@example.com'));
    expect(writeText).toHaveBeenCalledWith(link);
    await vi.waitFor(() => expect(page.text()).toContain('Enlace copiado.'));

    writeText.mockRejectedValueOnce(new Error('sin permiso'));
    await page.click('Copiar enlace');
    await vi.waitFor(() => expect(page.text()).toContain(link));
    vi.unstubAllGlobals();
  });

  it('agrega a alguien desde un modal y muestra su enlace', async () => {
    let invitations: Team['invitations'] = [];
    const page = await open({
      getTeam: async () => ({ collaborators: [], invitations }),
      invite: async (_id, email) => {
        invitations = [{ id: 'i-2', email, expiresAt: '2026-01-17T12:00:00Z' }];
      },
    });
    await vi.waitFor(() => expect(page.text()).toContain('Aún no hay colaboradores.'));
    await page.click('Agregar');
    const email = page.element.querySelector<HTMLInputElement>('#collaborator');
    if (!email) throw new Error('No existe el campo del correo.');
    email.value = 'nora@example.com';
    email.dispatchEvent(new Event('input'));
    await page.click('Crear invitación');

    await vi.waitFor(() => expect(page.text()).toContain('Copiar enlace para nora@example.com'));
    expect(page.element.querySelector('dialog')).toBeNull();
  });

  it('al quitar a alguien recomienda cambiar las claves', async () => {
    const removeCollaborator = vi.fn(async () => undefined);
    const page = await open({ removeCollaborator });
    await vi.waitFor(() => page.click('Quitar a Luis'));

    expect(removeCollaborator).toHaveBeenCalledWith('store-1', 'luis');
    await vi.waitFor(() => expect(page.text()).toContain('Si conocía las claves, cámbialas'));
  });
});
