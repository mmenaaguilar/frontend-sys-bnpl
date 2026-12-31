import type { ManagedMerchant, MerchantOrder, OrderSearch } from '@core/models/merchant.model';
import { path } from '@core/utils/path';
import type { BadgeTone } from '@shared/components-generic/badge-generic/badge-generic.component';
import type { Tab } from '@shared/components-generic/tabs-generic/tabs-generic.component';

export const MERCHANT_DETAIL_ENDPOINTS = {
  merchant: (id: string) => path`/business/merchants/${id}`,
  company: (id: string) => path`/business/merchants/${id}/company`,
  close: (id: string) => path`/business/merchants/${id}/close`,
  credential: (id: string, name: string) => path`/business/merchants/${id}/${name}`,
  activity: (id: string) => path`/business/merchants/${id}/activity`,
  orders: (id: string, { page, size, day }: OrderSearch) =>
    path`/business/merchants/${id}/orders?page=${page}&size=${size}` +
    (day ? path`&day=${day}` : ''),
  resend: (id: string, noticeId: string) =>
    path`/business/merchants/${id}/notices/${noticeId}/resend`,
  test: (id: string) => path`/business/merchants/${id}/test-notice`,
};

export const ORDER_STATUS: Record<
  MerchantOrder['status'],
  { readonly label: string; readonly tone: BadgeTone }
> = {
  pending: { label: 'El cliente aún no paga', tone: 'warning' },
  approved: { label: 'Pagado: ya puedes entregarlo', tone: 'success' },
  cancelled: { label: 'Anulado', tone: 'neutral' },
  returned: { label: 'Devuelto', tone: 'neutral' },
};

export const NOTICE_STATUS: Record<NonNullable<MerchantOrder['notice']>['status'], string> = {
  delivered: 'Aviso entregado.',
  waiting: 'Aviso en camino: lo reintentamos solos.',
  failed: 'El aviso no llegó y ya no lo reintentamos.',
};

/** Partes de la página de una tienda, según quién la maneja y si sigue vinculada. */
export const tabsFor = ({ access, status }: ManagedMerchant): readonly Tab[] => {
  const isOpen = status !== 'closed';
  const isOwner = access === 'owner';
  return [
    { id: 'sales', label: 'Ventas' },
    ...(isOpen ? [{ id: 'integration', label: 'Integración' }] : []),
    ...(isOpen && isOwner ? [{ id: 'team', label: 'Equipo' }] : []),
    ...(isOpen || !isOwner ? [{ id: 'settings', label: 'Ajustes' }] : []),
  ];
};
