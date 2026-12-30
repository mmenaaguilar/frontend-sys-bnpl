import { Pipe, type PipeTransform } from '@angular/core';
import type { MerchantStatus } from '@core/models/merchant.model';

const LABELS: Record<MerchantStatus, string> = {
  pending: 'Espera aprobación',
  active: 'Activa',
  suspended: 'Suspendida',
  closed: 'Desvinculada',
};

/** Nombre del estado de una tienda. */
@Pipe({ name: 'merchantStatus' })
export class MerchantStatusPipe implements PipeTransform {
  transform(status: MerchantStatus): string {
    return LABELS[status];
  }
}
