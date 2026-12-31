import type { MerchantOrder } from '@core/models/merchant.model';
import type { TableColumn } from '@shared/components-generic/table-generic/table-generic.component';

/** Valor de `day` en la dirección para no filtrar por día. */
export const ALL_DAYS = 'all';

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
  { id: 'notice', title: 'Aviso' },
  ...(orders.some(canResend) ? [{ id: 'actions', title: 'Acciones' }] : []),
];
