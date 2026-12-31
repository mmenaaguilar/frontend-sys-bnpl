import type { Merchant } from '@core/models/merchant.model';
import { ApiError } from '@core/utils/api-error';
import { type Api, company, merchant, render } from '../../../../testing.spec-helper';
import { AdminMerchantsComponent } from './admin-merchants.component';

describe('AdminMerchantsComponent', () => {
  const open = async (list: Merchant[], api: Partial<Api> = {}) => {
    const page = await render(
      AdminMerchantsComponent,
      {},
      { getAllMerchants: async () => list, ...api },
    );
    const names = () =>
      [...page.element.querySelectorAll('tbody strong')].map((name) => name.textContent);
    const search = (text: string) => {
      const field = page.element.querySelector<HTMLInputElement>('[type=search]');
      if (!field) throw new Error('No existe el buscador.');
      field.value = text;
      field.dispatchEvent(new Event('input'));
    };
    return { ...page, names, search };
  };
  const stores = (count: number): Merchant[] =>
    Array.from({ length: count }, (_, index) => ({
      ...merchant,
      id: String(index),
      name: `Tienda ${index + 1}`,
      status: 'active',
    }));

  it('aprueba una tienda y la suspende solo si lo confirma', async () => {
    const change = vi.fn(async (_id: string, action: 'activate' | 'suspend') => ({
      ...merchant,
      status: action === 'activate' ? ('active' as const) : ('suspended' as const),
    }));
    const page = await open([merchant], { changeMerchantStatus: change });
    await vi.waitFor(() => page.click('Aprobar Café Rosa'));
    expect(change).toHaveBeenCalledWith('store-1', 'activate');
    await vi.waitFor(() => page.click('Suspender Café Rosa'));
    expect(change).toHaveBeenCalledTimes(1);
    await page.click('Sí, suspenderla');
    expect(change).toHaveBeenLastCalledWith('store-1', 'suspend');
    await vi.waitFor(() => expect(page.text()).toContain('Reactivar Café Rosa'));
  });

  it('si falla, lo explica y no cambia el estado', async () => {
    const page = await open([merchant], {
      changeMerchantStatus: async () => {
        throw new ApiError('La tienda no existe.', 422);
      },
    });
    await vi.waitFor(() => page.click('Aprobar Café Rosa'));

    await vi.waitFor(() => expect(page.text()).toContain('La tienda no existe.'));
    expect(page.text()).toContain('Espera aprobación');
  });

  it('filtra por estado y pone primero las que esperan', async () => {
    const page = await open([
      { ...merchant, id: 'a', name: 'Activa Uno', status: 'active' },
      merchant,
    ]);
    await vi.waitFor(() => expect(page.names()).toEqual(['Café Rosa', 'Activa Uno']));

    await page.choose('Activas (1)');
    expect(page.names()).toEqual(['Activa Uno']);
    await page.choose('Suspendidas (0)');
    expect(page.text()).toContain('No hay tiendas en este grupo.');
  });

  it('avisa cuántas esperan aprobación y las muestra', async () => {
    const page = await open([
      { ...merchant, id: 'a', name: 'Activa Uno', status: 'active' },
      merchant,
    ]);
    await vi.waitFor(() => expect(page.text()).toContain('1 por aprobar'));
    page.search('activa');
    await page.click('1 por aprobar');

    expect(page.names()).toEqual(['Café Rosa']);
    expect(page.element.querySelector('.waiting')).toBeNull();
  });

  it('muestra 5 por página y vuelve a la primera al filtrar', async () => {
    const page = await open(stores(7));
    await vi.waitFor(() => expect(page.names()).toHaveLength(5));
    await page.click('Página siguiente');
    expect(page.names()).toEqual(['Tienda 6', 'Tienda 7']);
    expect(page.text()).toContain('Mostrando 6 al 7 de 7 tiendas');

    await page.choose('Activas (7)');
    expect(page.names()).toHaveLength(5);
  });

  it('busca por nombre sin importar tildes, o por RUC', async () => {
    const other = {
      ...merchant,
      id: 'z',
      name: 'Zapatería',
      company: { ...company, ruc: '20777102088' },
    };
    const page = await open([merchant, other]);
    await vi.waitFor(() => expect(page.names()).toHaveLength(2));
    page.search('ZAPATERIA');
    await vi.waitFor(() => expect(page.names()).toEqual(['Zapatería']));
    page.search(company.ruc);
    await vi.waitFor(() => expect(page.names()).toEqual(['Café Rosa']));
    page.search('nada');
    await vi.waitFor(() => expect(page.text()).toContain('Ninguna tienda coincide'));
  });

  it('muestra los datos de una tienda en una ventana', async () => {
    const page = await open([merchant]);
    await vi.waitFor(() => page.click('Ver datos de Café Rosa'));
    expect(page.element.querySelector('dialog')?.textContent).toContain(company.legalName);
    await page.click('Cerrar');

    expect(page.element.querySelector('dialog')).toBeNull();
  });
});
