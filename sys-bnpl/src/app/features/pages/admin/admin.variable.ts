import type { MerchantStatus } from '@core/models/merchant.model';
import { path } from '@core/utils/path';

export const ADMIN_ENDPOINTS = {
  portfolio: path`/credits/portfolio`,
  merchants: path`/admin/merchants`,
  status: (id: string, action: string) => path`/admin/merchants/${id}/${action}`,
};

/** Orden de las tiendas: primero las que piden una decisión. */
export const STATUS_ORDER: readonly MerchantStatus[] = ['pending', 'active', 'suspended', 'closed'];

export const FILTERS = [
  { id: 'all', label: 'Todas' },
  { id: 'pending', label: 'Por aprobar' },
  { id: 'active', label: 'Activas' },
  { id: 'suspended', label: 'Suspendidas' },
];
