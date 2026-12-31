import { inject, Injectable } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import { CREDIT_DETAIL_ENDPOINTS } from './credit-detail.variable';

/** Confirmación de un pago en espera. */
@Injectable({ providedIn: 'root' })
export class CreditDetailService {
  private readonly api = inject(ApiService);

  /** Pide al backend que consulte a la pasarela un pago en espera. */
  async verifyPayment(reference: string): Promise<void> {
    await this.api.post(CREDIT_DETAIL_ENDPOINTS.verify(reference));
  }
}
