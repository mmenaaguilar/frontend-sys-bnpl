import type { MerchantStatus } from '@core/models/merchant.model';

/** Orden de las tiendas: primero las que piden una decisión. */
export const STATUS_ORDER: readonly MerchantStatus[] = ['pending', 'active', 'suspended', 'closed'];

export const FILTERS = [
  { id: 'all', label: 'Todas' },
  { id: 'pending', label: 'Por aprobar' },
  { id: 'active', label: 'Activas' },
  { id: 'suspended', label: 'Suspendidas' },
];
