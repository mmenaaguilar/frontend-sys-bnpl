import { inject, Injectable } from '@angular/core';
import type { Company, Merchant, MerchantCredentials } from '@core/models/merchant.model';
import { ApiService } from '@core/services/api.service';
import { MERCHANT_REGISTRATION_ENDPOINTS } from './merchant-registration.variable';

/** Registro de una tienda nueva. */
@Injectable({ providedIn: 'root' })
export class MerchantRegistrationService {
  private readonly api = inject(ApiService);

  /** Con la primera, un cliente pasa a ser dueño. */
  registerMerchant(merchant: {
    readonly name: string;
    readonly company: Company;
  }): Promise<MerchantCredentials & { readonly merchant: Merchant }> {
    return this.api.post<MerchantCredentials & { merchant: Merchant }>(
      MERCHANT_REGISTRATION_ENDPOINTS.merchants,
      merchant,
    );
  }
}
