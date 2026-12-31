import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import type { MerchantOrder, OrderSearch } from '@core/models/merchant.model';
import { daysBefore, peruDay } from '@core/utils/peru-day';
import { type Api, openCalendar, pen, render } from '../../../../../testing.spec-helper';
import { MerchantOrdersComponent } from './merchant-orders.component';

/** Como lo nombra el calendario: «Lunes 28 de Diciembre de 2026». */
const calendarName = (day: string): string => {
  const [weekday, rest] = new Intl.DateTimeFormat('es', { dateStyle: 'full', timeZone: 'UTC' })
    .format(new Date(day))
    .replace('septiembre', 'setiembre')
    .split(', ');
  const capital = (word: string) => word[0].toUpperCase() + word.slice(1);
  const [date, , month, , year] = rest.split(' ');
  return `${capital(weekday)} ${date} de ${capital(month)} de ${year}`;
};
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
    const [year, month, date] = today.split('-');
    expect(page.element.querySelector<HTMLInputElement>('#day')?.value).toBe(
      `${date}/${month}/${year}`,
    );
  });

  it('cambia de página y la recuerda en la dirección', async () => {
    const page = await open();
    expect(page.text()).toContain('Aprobado');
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
    const calendar = openCalendar(page.element);
    const yesterday = daysBefore(today, 1);
    calendar.pick(calendarName(yesterday));

    await vi.waitFor(() => expect(page.text()).toContain('No hay pedidos de ese día.'));
    expect(page.url()).toBe(`/?day=${yesterday}`);
    calendar.press('Todos los días');
    await vi.waitFor(() => expect(page.text()).toContain('Mostrando 1 al 5 de 9 pedidos'));
    expect(page.getMerchantOrders).toHaveBeenLastCalledWith('store-1', { page: 1, size: 5 });
    calendar.press('Hoy');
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

  it('un día futuro en la dirección se toma como hoy', async () => {
    const page = await open();
    await TestBed.inject(Router).navigateByUrl(`/?page=2&day=${daysBefore(today, -1)}`);

    await vi.waitFor(() =>
      expect(page.getMerchantOrders).toHaveBeenLastCalledWith('store-1', {
        page: 2,
        size: 5,
        day: today,
      }),
    );
  });

  it('muestra el estado del pedido y el del aviso, cada uno en su columna', async () => {
    const orders: MerchantOrder[] = [
      { ...sold, id: '1', notice: { id: 'n', status: 'delivered', failures: 0 } },
      { ...sold, id: '2', status: 'returned', notice: { id: 'n', status: 'waiting', failures: 1 } },
      { ...sold, id: '3', status: 'pending', notice: undefined },
    ];
    const { element } = await open({ getMerchantOrders: async () => ({ orders, total: 3 }) });
    const cells = [...element.querySelectorAll('tbody tr')].map((row) =>
      [...row.querySelectorAll('.value')].slice(5, 7).map((cell) => cell.textContent?.trim()),
    );

    expect(cells).toEqual([
      ['Entregado', 'Aprobado'],
      ['En espera', 'Devuelto'],
      ['—', 'Pendiente'],
    ]);
  });

  it('solo ofrece reenviar el aviso si no llegó', async () => {
    const orders: MerchantOrder[] = [
      sold,
      { ...sold, id: '2', notice: { id: 'n', status: 'delivered', failures: 0 } },
      { ...sold, id: '3', notice: undefined },
    ];
    const { element } = await open({ getMerchantOrders: async () => ({ orders, total: 3 }) });
    const actions = [...element.querySelectorAll('td:last-child .value')];

    expect(element.querySelector('th:last-child')?.textContent?.trim()).toBe('Acciones');
    expect(actions.map((cell) => cell.textContent?.trim())).toEqual(['Reenviar aviso', '—', '—']);
  });

  it('si la página ya no existe, muestra la última', async () => {
    const page = await open();
    await TestBed.inject(Router).navigateByUrl('/?page=40&size=7');

    await vi.waitFor(() => expect(page.text()).toContain('Mostrando 6 al 9 de 9 pedidos'));
  });

  it('reenvía un aviso que no llegó', async () => {
    const resendNotice = vi.fn(async () => undefined);
    const page = await open({ resendNotice });
    await vi.waitFor(() => expect(page.text()).toContain('Fallido'));
    await page.click('Reenviar aviso');

    expect(resendNotice).toHaveBeenCalledWith('store-1', 'notice-1');
  });
});
