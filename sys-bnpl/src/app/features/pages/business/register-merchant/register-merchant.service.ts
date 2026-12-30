import { inject, Injectable } from '@angular/core';
import type {
  Company,
  Merchant,
  MerchantCredentials,
  MerchantSettings,
} from '@core/models/merchant.model';
import { ApiService } from '@core/services/api.service';
import { REGISTER_MERCHANT_ENDPOINTS } from './register-merchant.variable';

/** Registro de una tienda nueva. */
@Injectable({ providedIn: 'root' })
export class RegisterMerchantService {
  private readonly api = inject(ApiService);

  /** Con la primera, un cliente pasa a ser dueño. */
  registerMerchant(
    settings: MerchantSettings & { readonly company: Company },
  ): Promise<MerchantCredentials & { readonly merchant: Merchant }> {
    return this.api.post<MerchantCredentials & { merchant: Merchant }>(
      REGISTER_MERCHANT_ENDPOINTS.merchants,
      settings,
    );
  }
}
