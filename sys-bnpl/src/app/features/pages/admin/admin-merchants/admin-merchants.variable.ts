import type { MerchantStatus } from '@core/models/merchant.model';

/** Orden de las tiendas: primero las que piden una decisión. */
export const STATUS_ORDER: readonly MerchantStatus[] = ['pending', 'active', 'suspended', 'closed'];

export const FILTERS = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Por aprobar' },
  { value: 'active', label: 'Activas' },
  { value: 'suspended', label: 'Suspendidas' },
];
