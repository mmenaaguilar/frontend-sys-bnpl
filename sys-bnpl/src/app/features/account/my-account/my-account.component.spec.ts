import { TestBed } from '@angular/core/testing';
import type { Account } from '@core/models/account.model';
import { SessionService } from '@core/services/session.service';
import { ApiError } from '@core/utils/api-error';
import { type Api, render } from '../../../testing.spec-helper';
import { MyAccountComponent } from './my-account.component';

const ana: Account = {
  id: 'ana',
  email: 'ana@example.com',
  name: 'Ana Quispe',
  role: 'customer',
  hasPassword: false,
};

describe('MyAccountComponent', () => {
  const open = async (changePassword: Api['changePassword']) => {
    const page = await render(
      MyAccountComponent,
      {},
      { getAccount: async () => ana, changePassword },
    );
    await TestBed.inject(SessionService).load();
    const field = await vi.waitFor(() => {
      const found = page.element.querySelector<HTMLInputElement>('#password');
      if (!found) throw new Error('No existe el campo.');
      return found;
    });
    field.value = 'cuatro llamas corren';
    await page.click('Crear contraseña');
    return { page, field };
  };

  it('crea la contraseña y no la deja escrita', async () => {
    const changePassword = vi.fn(async () => ({ ...ana, hasPassword: true }));
    const { page, field } = await open(changePassword);

    expect(changePassword).toHaveBeenCalledWith('cuatro llamas corren');
    await vi.waitFor(() => expect(page.text()).toContain('Contraseña guardada'));
    expect(page.text()).toContain('Cambiar contraseña');
    expect(field.value).toBe('');
  });

  it('explica por qué no se pudo guardar', async () => {
    const { page } = await open(async () => {
      throw new ApiError('Por seguridad, sal y vuelve a entrar.', 422);
    });

    await vi.waitFor(() => expect(page.text()).toContain('sal y vuelve a entrar'));
  });
});
