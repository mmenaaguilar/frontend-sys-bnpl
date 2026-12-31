import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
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

  it('sin sesión solo ofrece cambiar de página e ingresar', async () => {
    const page = await render(
      HeaderComponent,
      {},
      {
        getAccount: async () => {
          throw new ApiError('Sin sesión.', 401);
        },
      },
    );
    const paths = [...page.element.querySelectorAll('a:not(.brand)')].map((link) =>
      link.getAttribute('href'),
    );

    expect(paths).toEqual(['/', '/stores', '/login']);
  });

  it('marca la página que se está viendo', async () => {
    const page = await render(
      HeaderComponent,
      {},
      {
        getAccount: async () => {
          throw new ApiError('Sin sesión.', 401);
        },
      },
    );
    await TestBed.inject(Router).navigateByUrl('/stores');

    await vi.waitFor(() =>
      expect(page.element.querySelector('[aria-current]')?.textContent).toBe('Tiendas'),
    );
  });

  it('junta el perfil, la cuenta y salir en un solo menú', async () => {
    const page = await open('admin');
    const menu = await vi.waitFor(() => {
      const found = page.element.querySelector('app-menu-generic .panel');
      if (!found) throw new Error('No hay menú.');
      return found;
    });

    for (const text of ['Nora Paz', 'nora@example.com', 'Administrador', 'Mi cuenta', 'Salir']) {
      expect(menu.textContent).toContain(text);
    }
    await TestBed.inject(Router).navigateByUrl('/credits');
    const pages = () =>
      [...page.element.querySelectorAll('.pages a')].map((link) => link.textContent);
    await vi.waitFor(() => expect(pages()).toEqual(['Mis compras', 'Mis tiendas', 'Gestión']));
    const current = page.element.querySelector('.pages [aria-current=page]');
    expect(current?.textContent).toBe('Mis compras');
  });

  it('cierra la sesión', async () => {
    const signOut = vi.fn(async () => undefined);
    const page = await open('owner', { signOut });
    await vi.waitFor(() => expect(page.text()).toContain('Mis tiendas'));
    await page.click('Salir');

    expect(signOut).toHaveBeenCalled();
    await vi.waitFor(() => expect(page.text()).toContain('Ingresar'));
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
