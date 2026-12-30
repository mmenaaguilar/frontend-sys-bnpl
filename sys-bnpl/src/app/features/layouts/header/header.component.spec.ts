import type { Account } from '@core/models/account.model';
import { ApiError } from '@core/utils/api-error';
import { type Api, render } from '../../../testing.spec-helper';
import { HeaderComponent } from './header.component';

const account = (role: Account['role']): Account => ({
  id: '1',
  email: 'nora@example.com',
  name: 'Nora Paz',
  role,
  hasPassword: false,
});

describe('HeaderComponent', () => {
  const open = (role: Account['role'], api: Partial<Api> = {}) =>
    render(HeaderComponent, {}, { getAccount: async () => account(role), ...api });

  it('muestra a cada quien sus enlaces', async () => {
    const page = await open('customer');

    await vi.waitFor(() => expect(page.text()).toContain('Registrarme como dueño'));
    expect(page.text()).not.toContain('Mis tiendas');
    expect(page.text()).not.toContain('Gestión');
  });

  it('cierra la sesión', async () => {
    const signOut = vi.fn(async () => undefined);
    const page = await open('owner', { signOut });
    await vi.waitFor(() => expect(page.text()).toContain('Mis tiendas'));
    await page.click('Salir');

    expect(signOut).toHaveBeenCalled();
    await vi.waitFor(() => expect(page.text()).toContain('Dinero de prueba'));
  });

  it('si no se pudo salir, lo dice y conserva la sesión', async () => {
    const page = await open('owner', {
      signOut: async () => {
        throw new ApiError('Inténtalo otra vez.', 500);
      },
    });
    await vi.waitFor(() => page.click('Salir'));

    await vi.waitFor(() => expect(page.text()).toContain('Inténtalo otra vez.'));
    expect(page.text()).toContain('Nora Paz');
  });
});
