import { inject, Injectable } from '@angular/core';
import type { CreditProfile } from '@core/models/credit.model';
import { ApiService } from '@core/services/api.service';
import { CREDITS_ENDPOINTS } from './credits.variable';

/** Puntos y cupo del cliente. */
@Injectable({ providedIn: 'root' })
export class CreditsService {
  private readonly api = inject(ApiService);

  getCreditProfile(): Promise<CreditProfile> {
    return this.api.get<CreditProfile>(CREDITS_ENDPOINTS.profile);
  }
}
