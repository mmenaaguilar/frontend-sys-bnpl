import { inject, Injectable } from '@angular/core';
import type {
  Company,
  Merchant,
  MerchantActivity,
  MerchantCredentials,
  MerchantOrderPage,
  MerchantSettings,
  OrderSearch,
  TestDelivery,
} from '@core/models/merchant.model';
import { ApiService } from '@core/services/api.service';
import { MERCHANT_DETAIL_ENDPOINTS } from './merchant-detail.variable';

/** Ventas, avisos y ajustes de una tienda. */
@Injectable({ providedIn: 'root' })
export class MerchantDetailService {
  private readonly api = inject(ApiService);

  updateMerchant(id: string, settings: MerchantSettings): Promise<Merchant> {
    return this.api.put<Merchant>(MERCHANT_DETAIL_ENDPOINTS.merchant(id), settings);
  }

  updateCompany(id: string, company: Company): Promise<Merchant> {
    return this.api.put<Merchant>(MERCHANT_DETAIL_ENDPOINTS.company(id), company);
  }

  /** Desvincula la tienda para siempre. */
  closeMerchant(id: string): Promise<Merchant> {
    return this.api.post<Merchant>(MERCHANT_DETAIL_ENDPOINTS.close(id));
  }

  /** Crea otra clave y la anterior deja de servir. */
  renewCredential(id: string, name: 'key' | 'webhook-secret'): Promise<MerchantCredentials> {
    return this.api.post<MerchantCredentials>(MERCHANT_DETAIL_ENDPOINTS.credential(id, name));
  }

  getMerchantActivity(id: string): Promise<MerchantActivity> {
    return this.api.get<MerchantActivity>(MERCHANT_DETAIL_ENDPOINTS.activity(id));
  }

  getMerchantOrders(id: string, search: OrderSearch): Promise<MerchantOrderPage> {
    return this.api.get<MerchantOrderPage>(MERCHANT_DETAIL_ENDPOINTS.orders(id, search));
  }

  async resendNotice(id: string, noticeId: string): Promise<void> {
    await this.api.post(MERCHANT_DETAIL_ENDPOINTS.resend(id, noticeId));
  }

  sendTestNotice(id: string): Promise<TestDelivery> {
    return this.api.post<TestDelivery>(MERCHANT_DETAIL_ENDPOINTS.test(id));
  }
}
