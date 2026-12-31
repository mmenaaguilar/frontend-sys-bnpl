import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import type { MerchantActivity } from '@core/models/merchant.model';
import { type Api, merchant, pen, render } from '../../../../testing.spec-helper';
import { MerchantDetailComponent } from './merchant-detail.component';

const activity: MerchantActivity = {
  commissionPercent: 8,
  totals: { sales: pen(300_00), returns: pen(0), commission: pen(24_00), net: pen(276_00) },
};

describe('MerchantDetailComponent', () => {
  const open = (api: Partial<Api> = {}, inputs: Record<string, string> = {}) =>
    render(
      MerchantDetailComponent,
      { id: 'store-1', ...inputs },
      {
        getMerchants: async () => [merchant],
        getMerchantActivity: async () => activity,
        getMerchantOrders: async () => ({ orders: [], total: 0 }),
        getTeam: async () => ({ collaborators: [], invitations: [] }),
        ...api,
      },
    );
  type Page = Awaited<ReturnType<typeof open>>;
  const tabs = (page: Page) =>
    [...page.element.querySelectorAll('app-tabs-generic button')].map((tab) =>
      tab.textContent?.trim(),
    );

  it('empieza en ventas y recuerda la parte elegida en la dirección', async () => {
    const page = await open();
    await vi.waitFor(() => expect(page.text()).toContain('Últimos pedidos'));
    expect(page.text()).toContain('Espera aprobación');
    expect(tabs(page)).toEqual(['Ventas', 'Integración', 'Equipo', 'Ajustes']);

    await page.click('Equipo');
    await vi.waitFor(() => expect(page.text()).toContain('Agregar colaborador'));
    expect(page.text()).not.toContain('Últimos pedidos');
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/?tab=team'));
  });

  it('sin los datos de la empresa lleva a completarlos', async () => {
    const page = await open({ getMerchants: async () => [{ ...merchant, company: undefined }] });
    await vi.waitFor(() => expect(page.text()).toContain('falta que completes los datos'));
    await page.click('Completar los datos');

    await vi.waitFor(() => expect(page.text()).toContain('Guardar empresa'));
  });

  it('sin direcciones lleva a completarlas y no envía avisos de prueba', async () => {
    const pending = { ...merchant, returnOrigins: [], webhookUrl: '' };
    const page = await open({ getMerchants: async () => [pending] }, { tab: 'integration' });
    await vi.waitFor(() => expect(page.text()).toContain('Primero agrega la dirección de avisos'));
    expect(page.text()).not.toContain('Enviar aviso de prueba');

    await page.click('Completar las direcciones');
    await vi.waitFor(() => expect(page.text()).toContain('Sitios de retorno'));
    expect(page.text()).not.toContain('Completar las direcciones');
  });

  it('desvincula la tienda solo después de confirmarlo', async () => {
    const closeMerchant = vi.fn(async () => ({ ...merchant, status: 'closed' as const }));
    const page = await open({ closeMerchant }, { tab: 'settings' });
    await vi.waitFor(() => page.click('Desvincular'));
    expect(closeMerchant).not.toHaveBeenCalled();
    await page.click('Sí, desvincularla');

    await vi.waitFor(() => expect(page.text()).toContain('Ya no vende con sys-bnpl'));
    expect(tabs(page)).toEqual([]);
  });

  it('un colaborador no ve claves, empresa ni colaboradores', async () => {
    const page = await open(
      { getMerchants: async () => [{ ...merchant, access: 'collaborator' }] },
      { tab: 'team' },
    );
    await vi.waitFor(() => expect(tabs(page)).toEqual(['Ventas', 'Integración', 'Ajustes']));
    expect(page.text()).toContain('Recibiste');

    await page.click('Integración');
    expect(page.text()).toContain('Enviar aviso de prueba');
    expect(page.text()).not.toContain('Cambiar clave');
    await page.click('Ajustes');
    expect(page.text()).toContain('Guardar cambios');
    expect(page.text()).toContain('Salir de esta tienda');
    expect(page.text()).not.toContain('Guardar empresa');
    expect(page.text()).not.toContain('Desvincular');
  });

  it('una tienda ajena no se encuentra', async () => {
    const getMerchantActivity = vi.fn(async () => activity);
    const { text } = await open({ getMerchantActivity }, { id: 'otra' });

    await vi.waitFor(() => expect(text()).toContain('No encontramos esa tienda'));
    expect(getMerchantActivity).not.toHaveBeenCalled();
  });
});
