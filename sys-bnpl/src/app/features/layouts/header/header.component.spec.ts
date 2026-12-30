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

  it('sin sesión ofrece entrar y la documentación', async () => {
    const page = await render(
      HeaderComponent,
      {},
      {
        getAccount: async () => {
          throw new ApiError('Sin sesión.', 401);
        },
      },
    );
    const paths = [...page.element.querySelectorAll('nav a')].map((link) =>
      link.getAttribute('href'),
    );

    expect(paths).toEqual(['/#how-it-works', '/#questions', '/stores', '/docs', '/login']);
  });

  it('en la página de tiendas ofrece volver a la de clientes', async () => {
    const page = await render(
      HeaderComponent,
      {},
      {
        getAccount: async () => {
          throw new ApiError('Sin sesión.', 401);
        },
      },
    );
    await TestBed.inject(Router).navigateByUrl('/stores#pricing');

    await vi.waitFor(() => expect(page.text()).toContain('Para clientes'));
    expect(page.text()).toContain('Costos');
    expect(page.text()).not.toContain('Para tiendas');
  });

  it('el botón Menú abre los enlaces y elegir uno los cierra', async () => {
    const page = await open('customer');
    const toggle = page.element.querySelector('.toggle');
    await page.click('Menú');
    expect(toggle?.getAttribute('aria-expanded')).toBe('true');

    await page.click('Documentación');
    expect(toggle?.getAttribute('aria-expanded')).toBe('false');
  });

  it('cierra la sesión', async () => {
    const signOut = vi.fn(async () => undefined);
    const page = await open('owner', { signOut });
    await vi.waitFor(() => expect(page.text()).toContain('Mis tiendas'));
    await page.click('Salir');

    expect(signOut).toHaveBeenCalled();
    await vi.waitFor(() => expect(page.text()).toContain('Entrar'));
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
