import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ApiError } from '@core/utils/api-error';
import { type Api, company, merchant, render } from '../../../../../testing.spec-helper';
import { RegisterModalComponent } from './register-modal.component';

describe('RegisterModalComponent', () => {
  const open = async (registerMerchant?: Api['registerMerchant']) => {
    const page = await render(
      RegisterModalComponent,
      {},
      { registerMerchant, getAccount: async () => undefined as never },
    );
    const closed = vi.fn();
    const registered = vi.fn();
    page.component.closed.subscribe(closed);
    page.component.registered.subscribe(registered);
    await vi.waitFor(() => expect(page.element.querySelector('#ruc')).not.toBeNull());
    const send = async () => {
      for (const [id, value] of Object.entries({
        ruc: company.ruc,
        'legal-name': company.legalName,
        address: company.address,
        phone: company.phone,
        name: 'Café Rosa',
      })) {
        const field = page.element.querySelector<HTMLInputElement>(`#${id}`);
        if (!field) throw new Error(`No existe el campo ${id}.`);
        field.value = value;
        field.dispatchEvent(new Event('input'));
      }
      await page.click('Registrar');
    };
    const x = () => page.element.querySelector<HTMLElement>('header button');
    return { ...page, closed, registered, send, x };
  };
  const created = async () => ({ merchant, key: 'k-1', webhookSecret: 'w-1' });

  it('la X la cierra al momento', async () => {
    const { closed, x } = await open();
    x()?.click();

    expect(closed).toHaveBeenCalledOnce();
  });

  it('con las claves en pantalla solo se cierra al confirmar que las guardó', async () => {
    const page = await open(created);
    await page.send();
    await vi.waitFor(() => expect(page.text()).toContain('k-1'));
    expect(page.registered).toHaveBeenCalledOnce();
    expect(page.x()).toBeNull();

    await page.click('Ya guardé mis claves');
    expect(page.closed).toHaveBeenCalledOnce();
  });

  it('al terminar lleva a los ajustes de la tienda', async () => {
    const page = await open(created);
    await page.send();
    await vi.waitFor(() => expect(page.text()).toContain('k-1'));
    await page.click('Ir a mi tienda');

    await vi.waitFor(() =>
      expect(TestBed.inject(Router).url).toBe('/business/store-1?tab=settings'),
    );
  });

  it('muestra el error dentro del modal', async () => {
    const page = await open(async () => {
      throw new ApiError('El RUC no es válido.', 422);
    });
    await page.send();

    await vi.waitFor(() =>
      expect(page.element.querySelector('dialog')?.textContent).toContain('El RUC no es válido.'),
    );
    expect(page.registered).not.toHaveBeenCalled();
  });
});
