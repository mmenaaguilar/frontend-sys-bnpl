import type { TableColumn } from '@shared/components-generic/table-generic/table-generic.component';

/** Columnas de la tabla de pedidos, en el orden en que se ven. */
export const ORDER_COLUMNS: readonly TableColumn[] = [
  { id: 'order', title: 'Pedido' },
  { id: 'date', title: 'Fecha' },
  { id: 'amount', title: 'Venta', align: 'end' },
  { id: 'commission', title: 'Comisión', align: 'end' },
  { id: 'net', title: 'Recibes', align: 'end' },
  { id: 'notice', title: 'Aviso' },
  { id: 'status', title: 'Estado' },
  { id: 'actions', title: 'Acciones' },
];
