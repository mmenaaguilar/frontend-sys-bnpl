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

  it('muestra el enlace de cada invitación', async () => {
    const page = await open();

    await vi.waitFor(() => expect(page.text()).toContain('ana@example.com'));
    const link = page.element.querySelector<HTMLInputElement>('input[readonly]');
    expect(link?.value).toBe(`${location.origin}/invitations/i-1`);
  });

  it('invita por correo', async () => {
    const invite = vi.fn(async () => undefined);
    const page = await open({ invite });
    await vi.waitFor(() => expect(page.text()).toContain('Crear invitación'));
    const email = page.element.querySelector<HTMLInputElement>('#collaborator');
    if (email) email.value = 'nora@example.com';
    await page.click('Crear invitación');

    expect(invite).toHaveBeenCalledWith('store-1', 'nora@example.com');
    await vi.waitFor(() => expect(page.text()).toContain('Copia el enlace'));
  });

  it('al quitar a alguien recomienda cambiar las claves', async () => {
    const removeCollaborator = vi.fn(async () => undefined);
    const page = await open({ removeCollaborator });
    await vi.waitFor(() => page.click('Quitar a Luis'));

    expect(removeCollaborator).toHaveBeenCalledWith('store-1', 'luis');
    await vi.waitFor(() => expect(page.text()).toContain('Si conocía las claves, cámbialas'));
  });
});
