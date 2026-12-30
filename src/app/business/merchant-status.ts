import type { MerchantStatus } from '../core/api/api.models';

export const MERCHANT_STATUS: Record<MerchantStatus, string> = {
  pending: 'Espera aprobación',
  active: 'Activa',
  suspended: 'Suspendida',
  closed: 'Desvinculada',
};
