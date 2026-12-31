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

  it('muestra y copia el enlace de cada invitación', async () => {
    const page = await open();

    await vi.waitFor(() => expect(page.text()).toContain('ana@example.com'));
    const link = page.element.querySelector<HTMLInputElement>('input[readonly]');
    expect(link?.value).toBe(`${location.origin}/invitations/i-1`);

    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    await page.click('Copiar enlace para ana@example.com');
    vi.unstubAllGlobals();
    expect(writeText).toHaveBeenCalledWith(link?.value);
    expect(page.text()).toContain('Enlace copiado.');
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

    await vi.waitFor(() => expect(page.text()).toContain('Enlace para nora@example.com'));
    expect(page.element.querySelector('dialog')).toBeNull();
  });

  it('cancela una invitación', async () => {
    const cancelInvitation = vi.fn(async () => undefined);
    const page = await open({ cancelInvitation });
    await vi.waitFor(() => page.click('Cancelar invitación de ana@example.com'));

    expect(cancelInvitation).toHaveBeenCalledWith('store-1', 'i-1');
    await vi.waitFor(() => expect(page.text()).toContain('Invitación cancelada.'));
  });

  it('al quitar a alguien recomienda cambiar las claves', async () => {
    const removeCollaborator = vi.fn(async () => undefined);
    const page = await open({ removeCollaborator });
    await vi.waitFor(() => page.click('Quitar a Luis'));

    expect(removeCollaborator).toHaveBeenCalledWith('store-1', 'luis');
    await vi.waitFor(() => expect(page.text()).toContain('Si conocía las claves, cámbialas'));
  });
});
