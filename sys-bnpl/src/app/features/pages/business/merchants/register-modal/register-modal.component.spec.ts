import { ApiError } from '@core/utils/api-error';
import { type Api, company, merchant, render } from '../../../../../testing.spec-helper';
import { RegisterModalComponent } from './register-modal.component';

describe('RegisterModalComponent', () => {
  const open = async (api: Partial<Api> = {}) => {
    const page = await render(RegisterModalComponent, {}, api);
    const closed = vi.fn();
    const registered = vi.fn();
    page.component.closed.subscribe(closed);
    page.component.registered.subscribe(registered);
    await vi.waitFor(() => expect(page.text()).toContain('1 de 2'));
    const type = (id: string, value: string) => {
      const field = page.element.querySelector<HTMLInputElement>(`#${id}`);
      if (!field) throw new Error(`No existe el campo ${id}.`);
      field.value = value;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const send = async () => {
      type('ruc', company.ruc);
      type('legal-name', company.legalName);
      type('address', company.address);
      type('phone', company.phone);
      await page.click('Continuar');
      type('name', 'Café Rosa');
      type('origins', 'https://cafe.pe');
      type('webhook', 'https://cafe.pe/avisos');
      await page.click('Registrar tienda');
    };
    const x = () => page.element.querySelector<HTMLElement>('header button');
    return { ...page, closed, registered, type, send, x };
  };

  it('sin nada escrito se cierra al momento', async () => {
    const { closed, x } = await open();
    x()?.click();

    expect(closed).toHaveBeenCalledOnce();
  });

  it('con algo escrito pregunta antes y lo conserva', async () => {
    const page = await open();
    page.type('ruc', '2010');
    page.x()?.click();
    await vi.waitFor(() => expect(page.text()).toContain('¿Salir sin registrar la tienda?'));
    expect(page.closed).not.toHaveBeenCalled();

    await page.click('Seguir registrando');
    expect(page.element.querySelector<HTMLInputElement>('#ruc')?.value).toBe('2010');
    page.x()?.click();
    await vi.waitFor(() => page.click('Sí, salir'));
    expect(page.closed).toHaveBeenCalledOnce();
  });

  it('con las claves en pantalla solo se cierra al confirmar que las guardó', async () => {
    const page = await open({
      registerMerchant: async () => ({ merchant, key: 'k-1', webhookSecret: 'w-1' }),
      getAccount: async () => undefined as never,
    });
    await page.send();
    await vi.waitFor(() => expect(page.text()).toContain('k-1'));
    expect(page.registered).toHaveBeenCalledOnce();
    expect(page.x()).toBeNull();

    await page.click('Ya guardé mis claves');
    expect(page.closed).toHaveBeenCalledOnce();
  });

  it('Volver regresa a la empresa sin borrar la tienda', async () => {
    const page = await open({
      registerMerchant: async () => {
        throw new ApiError('El RUC no es válido.', 422);
      },
    });
    await page.send();
    const step = () => page.element.querySelector('section:not([hidden]) h3')?.textContent;
    expect(step()).toContain('2 de 2');
    expect(page.element.querySelectorAll('.content .button')).toHaveLength(0);

    await page.click('Volver');
    expect(step()).toContain('1 de 2');
    await page.click('Continuar');
    expect(page.element.querySelector<HTMLInputElement>('#name')?.value).toBe('Café Rosa');
  });

  it('muestra el error dentro del modal', async () => {
    const page = await open({
      registerMerchant: async () => {
        throw new ApiError('El RUC no es válido.', 422);
      },
    });
    await page.send();

    await vi.waitFor(() =>
      expect(page.element.querySelector('dialog')?.textContent).toContain('El RUC no es válido.'),
    );
    expect(page.registered).not.toHaveBeenCalled();
  });
});
