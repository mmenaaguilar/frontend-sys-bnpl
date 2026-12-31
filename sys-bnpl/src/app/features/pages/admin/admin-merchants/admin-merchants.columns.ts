import type { TableColumn } from '@shared/components-generic/table-generic/table-generic.component';

/** Columnas de la tabla de tiendas, en el orden en que se ven. */
export const MERCHANT_COLUMNS: readonly TableColumn[] = [
  { id: 'name', title: 'Tienda' },
  { id: 'ruc', title: 'RUC' },
  { id: 'date', title: 'Registrada' },
  { id: 'status', title: 'Estado' },
  { id: 'actions', title: 'Acciones' },
];
