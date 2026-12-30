import { inject, Injectable } from '@angular/core';
import type { Merchant } from '@core/models/merchant.model';
import type { Portfolio } from '@core/models/portfolio.model';
import { ApiService } from '@core/services/api.service';
import { ADMIN_ENDPOINTS } from './admin.variable';

/** Resumen del negocio y todas las tiendas. Solo para el administrador. */
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = inject(ApiService);

  getPortfolio(): Promise<Portfolio> {
    return this.api.get<Portfolio>(ADMIN_ENDPOINTS.portfolio);
  }

  getAllMerchants(): Promise<Merchant[]> {
    return this.api.get<Merchant[]>(ADMIN_ENDPOINTS.merchants);
  }

  /** `activate` aprueba una tienda nueva o reactiva una suspendida. */
  changeMerchantStatus(id: string, action: 'activate' | 'suspend'): Promise<Merchant> {
    return this.api.post<Merchant>(ADMIN_ENDPOINTS.status(id, action));
  }
}
