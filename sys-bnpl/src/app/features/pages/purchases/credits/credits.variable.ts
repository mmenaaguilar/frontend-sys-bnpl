import type { CreditStatus } from '@core/models/credit.model';
import { path } from '@core/utils/path';

/** Compras que se ven a la vez. */
export const CREDITS_PER_PAGE = 4;

export const CREDITS_ENDPOINTS = {
  page: (page: number) => path`/credits?page=${page}&size=${CREDITS_PER_PAGE}`,
  some: (ids: readonly string[]) => path`/credits?ids=${ids.join(',')}&size=${ids.length}`,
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
