import type { MerchantOrder } from '@core/models/merchant.model';
import { path } from '@core/utils/path';

export const MERCHANT_DETAIL_ENDPOINTS = {
  merchant: (id: string) => path`/business/merchants/${id}`,
  company: (id: string) => path`/business/merchants/${id}/company`,
  close: (id: string) => path`/business/merchants/${id}/close`,
  credential: (id: string, name: string) => path`/business/merchants/${id}/${name}`,
  activity: (id: string) => path`/business/merchants/${id}/activity`,
  resend: (id: string, noticeId: string) =>
    path`/business/merchants/${id}/notices/${noticeId}/resend`,
  test: (id: string) => path`/business/merchants/${id}/test-notice`,
};

export const ORDER_STATUS: Record<MerchantOrder['status'], string> = {
  pending: 'El cliente aún no paga.',
  approved: 'Pagado: ya puedes entregarlo.',
  cancelled: 'Anulado.',
  returned: 'Devuelto.',
};

export const NOTICE_STATUS: Record<NonNullable<MerchantOrder['notice']>['status'], string> = {
  delivered: 'Aviso entregado.',
  waiting: 'Aviso en camino: lo reintentamos solos.',
  failed: 'El aviso no llegó y ya no lo reintentamos.',
};
