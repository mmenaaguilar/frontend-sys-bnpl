import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import type { MerchantOrder, OrderSearch } from '@core/models/merchant.model';
import { daysBefore, peruDay } from '@core/utils/peru-day';
import { type Api, pen, render } from '../../../../../testing.spec-helper';
import { MerchantOrdersComponent } from './merchant-orders.component';
import { columnsFor, dayOptions } from './merchant-orders.variable';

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

describe('MerchantOrdersComponent', () => {
  const today = peruDay(new Date());
  const open = async (api: Partial<Api> = {}) => {
    const getMerchantOrders = vi.fn(async (_id: string, { page, size, day }: OrderSearch) => ({
      orders:
        (day && day !== today) || page > 2
          ? []
          : [{ ...sold, description: `Página ${page} de ${size}` }],
      total: day && day !== today ? 0 : 9,
    }));
    const page = await render(
      MerchantOrdersComponent,
      { merchantId: 'store-1' },
      { getMerchantOrders, ...api },
    );
    await vi.waitFor(() => expect(page.element.querySelector('table')).not.toBeNull());
    return { ...page, getMerchantOrders, url: () => TestBed.inject(Router).url };
  };

  it('empieza con los pedidos de hoy', async () => {
    const page = await open();
    expect(page.getMerchantOrders).toHaveBeenCalledWith('store-1', {
      page: 1,
      size: 5,
      day: today,
    });
    expect(page.element.querySelector('.ng-value')?.textContent).toContain('Hoy');
  });

  it('cambia de página y la recuerda en la dirección', async () => {
    const page = await open();
    expect(page.text()).toContain('Pagado: ya puedes entregarlo');
    await page.click('Página siguiente');

    await vi.waitFor(() => expect(page.text()).toContain('Mostrando 6 al 9 de 9 pedidos'));
    expect(page.getMerchantOrders).toHaveBeenLastCalledWith('store-1', {
      page: 2,
      size: 5,
      day: today,
    });
    expect(page.url()).toBe('/?page=2');
  });

  it('al elegir otro día vuelve a la primera página, y puede mostrar todos', async () => {
    const page = await open();
    await page.click('Página siguiente');
    await vi.waitFor(() => expect(page.url()).toBe('/?page=2'));
    await page.choose('Ayer');

    await vi.waitFor(() => expect(page.text()).toContain('No hay pedidos de ese día.'));
    expect(page.url()).toBe(`/?day=${daysBefore(today, 1)}`);
    await page.choose('Todos los días');
    await vi.waitFor(() => expect(page.text()).toContain('Mostrando 1 al 5 de 9 pedidos'));
    expect(page.getMerchantOrders).toHaveBeenLastCalledWith('store-1', { page: 1, size: 5 });
    await page.choose('Hoy');
    await vi.waitFor(() => expect(page.url()).toBe('/'));
  });

  it('actualiza la lista y avisa para actualizar los totales', async () => {
    const page = await open();
    const refreshed = vi.fn();
    page.component.refreshed.subscribe(refreshed);
    await page.click('Actualizar pedidos');

    await vi.waitFor(() => expect(page.getMerchantOrders).toHaveBeenCalledTimes(2));
    expect(refreshed).toHaveBeenCalledOnce();
  });

  it('ofrece los últimos días y también uno más antiguo si se eligió', () => {
    const options = dayOptions('2026-12-30', '2025-01-05');
    expect(options.slice(0, 4).map(({ label }) => label)).toEqual([
      'Todos los días',
      'Hoy, 30 de diciembre',
      'Ayer, 29 de diciembre',
      'lunes, 28 de diciembre',
    ]);
    expect(options.at(-1)).toEqual({ value: '2025-01-05', label: '5 de enero de 2025' });
  });

  it('solo pone la columna de acciones si hace falta', () => {
    const titles = (order: MerchantOrder) => columnsFor([order]).map(({ title }) => title);
    expect(titles(sold)).toContain('Acciones');
    expect(titles({ ...sold, notice: undefined })).not.toContain('Acciones');
  });

  it('si la página ya no existe, muestra la última', async () => {
    const page = await open();
    await TestBed.inject(Router).navigateByUrl('/?page=40&size=7');

    await vi.waitFor(() => expect(page.text()).toContain('Mostrando 6 al 9 de 9 pedidos'));
  });

  it('reenvía un aviso que no llegó', async () => {
    const resendNotice = vi.fn(async () => undefined);
    const page = await open({ resendNotice });
    await vi.waitFor(() => expect(page.text()).toContain('Intentos fallidos: 10'));
    await page.click('Reenviar aviso');

    expect(resendNotice).toHaveBeenCalledWith('store-1', 'notice-1');
  });
});
