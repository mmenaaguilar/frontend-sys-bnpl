import { inject, Injectable } from '@angular/core';
import type { CreditPage, CreditProfile } from '@core/models/credit.model';
import { ApiService } from '@core/services/api.service';
import { CREDITS_ENDPOINTS } from './credits.variable';

/** Compras, puntos y cupo del cliente. */
@Injectable({ providedIn: 'root' })
export class CreditsService {
  private readonly api = inject(ApiService);

  getCreditPage(page: number): Promise<CreditPage> {
    return this.api.get<CreditPage>(CREDITS_ENDPOINTS.page(page));
  }

  /** Qué se compró en cada una, según su `id`. */
  async getCreditNames(ids: readonly string[]): Promise<ReadonlyMap<string, string>> {
    const { credits } = await this.api.get<CreditPage>(CREDITS_ENDPOINTS.some(ids));
    return new Map(credits.map(({ id, description }) => [id, description]));
  }

  getCreditProfile(): Promise<CreditProfile> {
    return this.api.get<CreditProfile>(CREDITS_ENDPOINTS.profile);
  }
}
