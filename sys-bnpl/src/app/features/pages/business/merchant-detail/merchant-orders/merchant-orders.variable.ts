import type { MerchantOrder } from '@core/models/merchant.model';
import { daysBefore } from '@core/utils/peru-day';
import type { SelectOption } from '@shared/components-generic/select-generic/select-generic.component';
import type { TableColumn } from '@shared/components-generic/table-generic/table-generic.component';

/** Valor de la opción que no filtra por día. */
export const ALL_DAYS = 'all';
const DAYS_SHOWN = 90;
const DAY = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const WEEKDAY = new Intl.DateTimeFormat('es-PE', { weekday: 'long', timeZone: 'UTC' });
const YEAR = new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'UTC' });

/** Todos, hoy, ayer y los días anteriores. Si se eligió uno más antiguo, también aparece. */
export const dayOptions = (today: string, chosen: string): SelectOption[] => {
  const days = Array.from({ length: DAYS_SHOWN }, (_, index) => daysBefore(today, index));
  const options = days.map((value, index) => {
    const date = new Date(value);
    const name = ['Hoy', 'Ayer'][index] ?? WEEKDAY.format(date);
    return { value, label: `${name}, ${DAY.format(date)}` };
  });
  const isListed = chosen === ALL_DAYS || days.includes(chosen);
  return [
    { value: ALL_DAYS, label: 'Todos los días' },
    ...options,
    ...(isListed ? [] : [{ value: chosen, label: YEAR.format(new Date(chosen)) }]),
  ];
};

/** El aviso todavía no llegó a la tienda y se puede reenviar. */
export const canResend = ({ notice }: MerchantOrder): boolean =>
  !!notice && notice.status !== 'delivered';

/** Las acciones solo se muestran si algún pedido las necesita. */
export const columnsFor = (orders: readonly MerchantOrder[]): TableColumn[] => [
  { id: 'order', title: 'Pedido' },
  { id: 'date', title: 'Fecha' },
  { id: 'amount', title: 'Venta', align: 'end' },
  { id: 'commission', title: 'Comisión', align: 'end' },
  { id: 'net', title: 'Recibes', align: 'end' },
  { id: 'status', title: 'Estado' },
  ...(orders.some(canResend) ? [{ id: 'actions', title: 'Acciones' }] : []),
];
