import type { InstallmentStatus } from '@core/models/credit.model';

export const INSTALLMENT_STATUS: Record<InstallmentStatus, string> = {
  pending: 'Pendiente',
  overdue: 'Atrasada',
  paid: 'Pagada',
  cancelled: 'Anulada',
};
