import type { CreditStatus } from '@core/models/credit.model';
import { path } from '@core/utils/path';

export const CREDITS_ENDPOINTS = {
  profile: path`/credit-profile`,
};

export const CREDIT_STATUS: Record<CreditStatus, string> = {
  pending: 'Sin iniciar',
  active: 'Al día',
  overdue: 'Atrasada',
  paid: 'Pagada',
  'written-off': 'Deuda pendiente',
  returned: 'Devuelta',
  cancelled: 'Anulada',
};
