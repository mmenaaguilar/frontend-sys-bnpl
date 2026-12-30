import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import type { Account } from '@core/models/account.model';
import { ApiError } from '@core/utils/api-error';
import { type Api, render } from '../../../testing.spec-helper';
import { LoginComponent } from './login.component';

const account = (role: Account['role']): Account => ({
  id: '1',
  email: 'nora@example.com',
  name: role === 'newcomer' || role === 'admin' ? undefined : 'Nora Paz',
  role,
  hasPassword: false,
});

describe('LoginComponent', () => {
  const open = (api: Partial<Api> = {}, inputs: Record<string, string> = {}) =>
    render(
      LoginComponent,
      { returnTo: '/checkout/order-1', ...inputs },
      {
        getAccount: async () => {
          throw new ApiError('Debes iniciar sesión.', 401);
        },
        getLoginMethods: async () => ['code', 'password'],
        requestLoginCode: async () => undefined,
        signIn: async () => account('customer'),
        ...api,
      },
    );
  type Page = Awaited<ReturnType<typeof open>>;
  const fill = async (page: Page, values: Record<string, string>, button: string) => {
    for (const [id, value] of Object.entries(values)) {
      const field = await vi.waitFor(() => {
        const found = page.element.querySelector<HTMLInputElement>(`#${id}`);
        if (!found) throw new Error(`No existe el campo ${id}.`);
        return found;
      });
      field.value = value;
    }
    await page.click(button);
  };
  const askCode = async (page: Page) => {
    await vi.waitFor(() => page.click('Código por correo'));
    await fill(page, { email: 'nora@example.com' }, 'Enviar código');
  };
  const url = () => TestBed.inject(Router).url;
  const see = (page: Page, text: string) => vi.waitFor(() => expect(page.text()).toContain(text));
  const seeUrl = (expected: string) => vi.waitFor(() => expect(url()).toBe(expected));

  it('entra con el código y vuelve a la compra', async () => {
    const signIn = vi.fn(async () => account('customer'));
    const page = await open({ signIn });
    await askCode(page);
    await see(page, 'Enviamos 6 números a nora@example.com');

    await fill(page, { code: '482 913' }, 'Entrar');
    expect(signIn).toHaveBeenCalledWith('nora@example.com', '482 913');
    await seeUrl('/checkout/order-1');
  });

  it('la primera vez pide los datos antes de seguir', async () => {
    const completeProfile = vi.fn(async () => account('customer'));
    const page = await open({ signIn: async () => account('newcomer'), completeProfile });
    await askCode(page);
    await fill(page, { code: '482913' }, 'Entrar');
    await see(page, 'Completa tus datos');
    expect(url()).toBe('/');

    await fill(page, { name: 'Nora Paz', dni: '40000009' }, 'Continuar');
    expect(completeProfile).toHaveBeenCalledWith('Nora Paz', '40000009');
    await seeUrl('/checkout/order-1');
  });

  it('un código equivocado explica el problema y deja pedir otro', async () => {
    const requestLoginCode = vi.fn(async () => undefined);
    const page = await open({
      requestLoginCode,
      signIn: async () => {
        throw new ApiError('El código no es correcto.', 422);
      },
    });
    await askCode(page);
    await fill(page, { code: '000000' }, 'Entrar');
    await see(page, 'El código no es correcto.');

    await page.click('Enviar otro código');
    expect(requestLoginCode).toHaveBeenCalledTimes(2);
    await see(page, 'El anterior ya no sirve');
  });

  it('empieza con correo y contraseña', async () => {
    const signInWithPassword = vi.fn(async () => account('customer'));
    const page = await open({ signInWithPassword });
    await see(page, 'Inicia sesión');
    expect(page.text()).not.toContain('Para probar');

    await fill(page, { email: 'nora@example.com', password: 'cuatro llamas corren' }, 'Ingresar');
    expect(signInWithPassword).toHaveBeenCalledWith('nora@example.com', 'cuatro llamas corren');
    await seeUrl('/checkout/order-1');
  });

  it('al cambiar de forma de entrar conserva el correo escrito', async () => {
    const page = await open();
    const email = () => page.element.querySelector<HTMLInputElement>('#email')?.value;
    await fill(page, { email: 'nora@example.com' }, 'Código por correo');
    await see(page, 'Entra con un código');
    expect(email()).toBe('nora@example.com');

    await page.click('Contraseña');
    await see(page, 'Inicia sesión');
    expect(email()).toBe('nora@example.com');
  });

  it('para crear una cuenta empieza con el código', async () => {
    const page = await open({}, { method: 'code' });

    await see(page, 'Si es tu primera vez, así creas tu cuenta');
  });

  it('a quien viene de una tienda le habla de vender', async () => {
    const page = await open({}, { returnTo: '/business/register' });

    await see(page, 'Vende en cuotas. Cobra completo.');
  });

  it('ofrece Google solo si está activo y recuerda la compra', async () => {
    const page = await open({ getLoginMethods: async () => ['code', 'google'] });
    await see(page, 'Google');

    const link = page.element.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/api/auth/google?returnTo=%2Fcheckout%2Forder-1');
  });

  it('sin Google no muestra su botón y explica un regreso fallido', async () => {
    const page = await open({}, { google: 'failed' });
    await see(page, 'No pudimos entrar con Google');

    expect(page.element.querySelector('[href*=google]')).toBeNull();
  });

  it('el administrador sin datos entra a la gestión, pero no compra', async () => {
    await open({ getAccount: async () => account('admin') }, { returnTo: '/admin' });
    await seeUrl('/admin');
  });

  it('al administrador le pide los datos antes de comprar', async () => {
    const page = await open({ getAccount: async () => account('admin') });

    await see(page, 'Completa tus datos');
    expect(page.text()).toContain('Ir al panel de gestión');
  });

  it('quien ya tiene sesión sigue de largo', async () => {
    await open({ getAccount: async () => account('customer') });

    await seeUrl('/checkout/order-1');
  });
});
