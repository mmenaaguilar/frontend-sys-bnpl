import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import type { MerchantOrder, OrderSearch } from '@core/models/merchant.model';
import { type Api, pen, render } from '../../../../../testing.spec-helper';
import { MerchantOrdersComponent } from './merchant-orders.component';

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
  const open = async (api: Partial<Api> = {}) => {
    const getMerchantOrders = vi.fn(async (_id: string, { page, size, day }: OrderSearch) => ({
      orders: day || page > 2 ? [] : [{ ...sold, description: `Página ${page} de ${size}` }],
      total: day ? 0 : 9,
    }));
    const page = await render(
      MerchantOrdersComponent,
      { merchantId: 'store-1' },
      { getMerchantOrders, ...api },
    );
    await vi.waitFor(() => expect(page.element.querySelector('ul, .message')).not.toBeNull());
    return { ...page, getMerchantOrders, url: () => TestBed.inject(Router).url };
  };

  it('cambia de página y la recuerda en la dirección', async () => {
    const page = await open();
    expect(page.text()).toContain('Pagado: ya puedes entregarlo');
    await page.click('Página siguiente');

    await vi.waitFor(() => expect(page.text()).toContain('Mostrando 6 al 9 de 9 pedidos'));
    expect(page.getMerchantOrders).toHaveBeenLastCalledWith('store-1', { page: 2, size: 5 });
    expect(page.url()).toBe('/?page=2');
  });

  it('filtra por día desde la primera página y permite quitar el filtro', async () => {
    const page = await open();
    await page.click('Página siguiente');
    await vi.waitFor(() => expect(page.url()).toBe('/?page=2'));
    const day = page.element.querySelector<HTMLInputElement>('#day');
    if (day) day.value = '2026-12-30';
    day?.dispatchEvent(new Event('change'));

    await vi.waitFor(() => expect(page.text()).toContain('No hay pedidos de ese día.'));
    expect(page.url()).toBe('/?day=2026-12-30');
    await page.click('Ver todos');
    await vi.waitFor(() => expect(page.text()).toContain('Mostrando 1 al 5 de 9 pedidos'));
    expect(page.url()).toBe('/');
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
