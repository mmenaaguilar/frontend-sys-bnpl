import { merchant, render } from '../../../../testing.spec-helper';
import { MerchantFormComponent } from './merchant-form.component';

describe('MerchantFormComponent', () => {
  const open = async (returnOrigins: string[] = merchant.returnOrigins.slice()) => {
    const settings = { ...merchant, returnOrigins };
    const page = await render(MerchantFormComponent, { action: 'Guardar', settings }, {});
    const send = vi.fn();
    page.component.send.subscribe(send);
    const save = () => page.element.querySelector<HTMLButtonElement>('form > .button');
    const sites = () =>
      [...page.element.querySelectorAll<HTMLInputElement>('[id^=origin-]')]
        .filter(({ tagName }) => tagName === 'INPUT')
        .map(({ value }) => value);
    return { ...page, settings, send, save, sites };
  };

  it('solo deja guardar si algo cambió', async () => {
    const page = await open();
    expect(page.save()?.disabled).toBe(true);
    await page.write({ name: 'Café Nora' });
    await vi.waitFor(() => expect(page.save()?.disabled).toBe(false));
    await page.write({ name: merchant.name });

    await vi.waitFor(() => expect(page.save()?.disabled).toBe(true));
  });

  it('agrega sitios hasta 5 y quita el que se elige', async () => {
    const page = await open(['https://a.pe', 'https://b.pe', 'https://c.pe', 'https://d.pe']);
    await page.click('Agregar sitio');
    expect(page.sites()).toHaveLength(5);
    expect(page.text()).not.toContain('Agregar sitio');
    await page.write({ 'origin-4': 'https://e.pe/' });
    await page.click('Quitar sitio 2');
    await page.click('Guardar');

    expect(page.send).toHaveBeenCalledWith({
      name: merchant.name,
      returnOrigins: ['https://a.pe', 'https://c.pe', 'https://d.pe', 'https://e.pe'],
      webhookUrl: merchant.webhookUrl,
    });
  });

  it('el único sitio no se puede quitar, y uno vacío no se envía', async () => {
    const page = await open();
    expect(page.text()).not.toContain('Quitar sitio');
    await page.click('Agregar sitio');
    await page.write({ name: 'Café Nora' });
    await page.click('Guardar');

    expect(page.send.mock.lastCall?.[0].returnOrigins).toEqual(merchant.returnOrigins);
  });

  it('explica debajo del campo una dirección mal escrita', async () => {
    const page = await open();
    await page.write({ webhook: 'cafe', 'origin-0': 'https://cafe.pe/carrito' });
    await page.click('Guardar');

    await vi.waitFor(() => expect(page.text()).toContain('Escribe la dirección completa'));
    expect(page.text()).toContain('Escribe solo el sitio');
    expect(page.send).not.toHaveBeenCalled();
  });

  it('conserva lo escrito si la tienda vuelve a llegar con los mismos datos', async () => {
    const page = await open();
    await page.write({ name: 'Café Nora' });
    await page.set('settings', { ...page.settings, status: 'active' });
    expect(page.element.querySelector<HTMLInputElement>('#name')?.value).toBe('Café Nora');

    await page.set('settings', { ...page.settings, name: 'Café Nora' });
    await vi.waitFor(() => expect(page.save()?.disabled).toBe(true));
  });
});
