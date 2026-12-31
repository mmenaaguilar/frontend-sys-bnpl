import { merchant, render } from '../../../../testing.spec-helper';
import { MerchantsComponent } from './merchants.component';

describe('MerchantsComponent', () => {
  it('muestra las tiendas y su estado', async () => {
    const { text } = await render(MerchantsComponent, {}, { getMerchants: async () => [merchant] });

    await vi.waitFor(() => expect(text()).toContain('Café Rosa'));
    expect(text()).toContain('Espera aprobación');
    expect(text()).toContain('Registrar una tienda');
  });

  it('registra sin salir de la lista', async () => {
    const page = await render(MerchantsComponent, {}, { getMerchants: async () => [merchant] });
    await vi.waitFor(() => expect(page.text()).toContain('Café Rosa'));
    expect(page.element.querySelector('dialog')).toBeNull();

    await page.click('Registrar una tienda');
    expect(page.element.querySelector('dialog')?.open).toBe(true);
    page.element.querySelector<HTMLElement>('[aria-label=Cerrar]')?.click();
    await vi.waitFor(() => expect(page.element.querySelector('dialog')).toBeNull());
  });

  it('se abre sola si la dirección lo pide', async () => {
    const page = await render(
      MerchantsComponent,
      { register: 'true' },
      { getMerchants: async () => [merchant] },
    );

    expect(page.element.querySelector('dialog')?.open).toBe(true);
  });
});
