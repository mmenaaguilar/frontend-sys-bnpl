import type { MerchantActivity, MerchantOrder } from '../core/api/api.models';
import type { BnplApi } from '../core/api/bnpl-api';
import { company, merchant, pen, render } from '../testing.spec-helper';
import { MerchantDetail } from './merchant-detail';

const sold: MerchantOrder = {
  id: 'order-1',
  merchantOrderId: 'A-1',
  description: 'Cafetera',
  status: 'approved',
  createdAt: '2026-01-10T12:00:00Z',
  amount: pen(300_00),
  commission: pen(24_00),
  net: pen(276_00),
  notice: { id: 'notice-1', status: 'failed', failures: 10 },
};
const activity: MerchantActivity = {
  commissionPercent: 8,
  totals: { sales: pen(300_00), returns: pen(0), commission: pen(24_00), net: pen(276_00) },
  orders: [sold],
};

describe('MerchantDetail', () => {
  const open = (api: Partial<BnplApi> = {}, id = 'store-1') =>
    render(
      MerchantDetail,
      { id },
      {
        getMerchants: async () => [merchant],
        getMerchantActivity: async () => activity,
        getTeam: async () => ({ collaborators: [], invitations: [] }),
        ...api,
      },
    );

  it('muestra el dinero, la comisión y cómo conectarse', async () => {
    const { text } = await open();

    await vi.waitFor(() => expect(text()).toMatch(/Recibiste ?S\/ 276\.00/));
    expect(text()).toContain('(8 %)');
    expect(text()).toContain('Espera aprobación');
    expect(text()).toContain('/api/orders');
  });

  it('reenvía un aviso que no llegó', async () => {
    const resendNotice = vi.fn(async () => undefined);
    const page = await open({ resendNotice });
    await vi.waitFor(() => expect(page.text()).toContain('Intentos fallidos: 10'));
    await page.click('Reenviar aviso');

    expect(resendNotice).toHaveBeenCalledWith('store-1', 'notice-1');
  });

  it('cuenta cómo respondió la tienda al aviso de prueba', async () => {
    const sendTestNotice = vi
      .fn<BnplApi['sendTestNotice']>()
      .mockResolvedValueOnce({ delivered: true, status: 204 })
      .mockResolvedValueOnce({ delivered: false, status: 401 })
      .mockResolvedValueOnce({ delivered: false });
    const page = await open({ sendTestNotice });
    for (const result of ['recibió el aviso', 'código 401', 'no respondió']) {
      await vi.waitFor(() => page.click('Enviar aviso de prueba'));
      await vi.waitFor(() => expect(page.text()).toContain(result));
    }
  });

  it('cambia una clave solo después de confirmarlo', async () => {
    const renewCredential = vi.fn(async () => ({ key: 'nueva' }));
    const page = await open({ renewCredential });
    await page.click('Cambiar clave secreta');
    expect(renewCredential).not.toHaveBeenCalled();
    await page.click('Sí, cambiarla');

    expect(renewCredential).toHaveBeenCalledWith('store-1', 'key');
    await vi.waitFor(() => expect(page.text()).toContain('nueva'));
  });

  it('sin los datos de la empresa pide completarlos', async () => {
    const updateCompany = vi.fn(async () => merchant);
    const page = await open({
      getMerchants: async () => [{ ...merchant, company: undefined }],
      updateCompany,
    });
    await vi.waitFor(() => expect(page.text()).toContain('falta que completes los datos'));
    for (const [id, value] of [
      ['ruc', company.ruc],
      ['legal-name', company.legalName],
      ['address', company.address],
      ['phone', company.phone],
    ]) {
      const field = page.element.querySelector<HTMLInputElement>(`#${id}`);
      if (field) field.value = value;
    }
    await page.click('Guardar empresa');

    expect(updateCompany).toHaveBeenCalledWith('store-1', company);
    await vi.waitFor(() => expect(page.text()).not.toContain('falta que completes los datos'));
  });

  it('aprobada, no deja cambiar el RUC', async () => {
    const page = await open({ getMerchants: async () => [{ ...merchant, status: 'active' }] });

    await vi.waitFor(() =>
      expect(page.element.querySelector<HTMLInputElement>('#ruc')?.readOnly).toBe(true),
    );
    expect(page.element.querySelector<HTMLInputElement>('#phone')?.readOnly).toBe(false);
  });

  it('desvincula la tienda solo después de confirmarlo', async () => {
    const closeMerchant = vi.fn(async () => ({ ...merchant, status: 'closed' as const }));
    const page = await open({ closeMerchant });
    await vi.waitFor(() => page.click('Desvincular'));
    expect(closeMerchant).not.toHaveBeenCalled();
    await page.click('Sí, desvincularla');

    await vi.waitFor(() => expect(page.text()).toContain('Ya no vende con sys-bnpl'));
    expect(page.text()).not.toContain('Cambiar clave secreta');
  });

  it('un colaborador no ve claves, empresa ni colaboradores', async () => {
    const { text } = await open({
      getMerchants: async () => [{ ...merchant, access: 'collaborator' }],
    });

    await vi.waitFor(() => expect(text()).toContain('Salir de esta tienda'));
    expect(text()).toContain('Guardar cambios');
    for (const hidden of ['Cambiar clave', 'Guardar empresa', 'Crear invitación', 'Desvincular']) {
      expect(text()).not.toContain(hidden);
    }
  });

  it('una tienda ajena no se encuentra', async () => {
    const getMerchantActivity = vi.fn(async () => activity);
    const { text } = await open({ getMerchantActivity }, 'otra');

    await vi.waitFor(() => expect(text()).toContain('No encontramos esa tienda'));
    expect(getMerchantActivity).not.toHaveBeenCalled();
  });
});
