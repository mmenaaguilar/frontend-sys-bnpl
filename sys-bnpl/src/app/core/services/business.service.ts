import { inject, Injectable } from '@angular/core';
import type { ManagedMerchant } from '@core/models/merchant.model';
import { path } from '@core/utils/path';
import { ApiService } from './api.service';

/** Lo que comparten las pantallas de tiendas. */
@Injectable({ providedIn: 'root' })
export class BusinessService {
  private readonly api = inject(ApiService);

  /** Tiendas que maneja quien inició sesión, propias o como colaborador. */
  getMerchants(): Promise<ManagedMerchant[]> {
    return this.api.get<ManagedMerchant[]>(path`/business/merchants`);
  }

  /** Lo hace el dueño, o el propio colaborador para salir. */
  async removeCollaborator(id: string, accountId: string): Promise<void> {
    await this.api.delete(path`/business/merchants/${id}/collaborators/${accountId}`);
  }
}
