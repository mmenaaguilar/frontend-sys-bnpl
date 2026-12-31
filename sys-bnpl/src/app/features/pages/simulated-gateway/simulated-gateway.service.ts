import { inject, Injectable } from '@angular/core';
import type { SimulatedCharge } from '@core/models/payment.model';
import { ApiService } from '@core/services/api.service';
import { SIMULATED_GATEWAY_ENDPOINTS } from './simulated-gateway.variable';

/** Cobros de la pasarela simulada. */
@Injectable({ providedIn: 'root' })
export class SimulatedGatewayService {
  private readonly api = inject(ApiService);

  getSimulatedCharge(code: string): Promise<SimulatedCharge> {
    return this.api.get<SimulatedCharge>(SIMULATED_GATEWAY_ENDPOINTS.charge(code));
  }

  /** `webhooks` indica cuántas veces la pasarela avisa a sys-bnpl. */
  resolveSimulatedCharge(
    code: string,
    result: 'approved' | 'rejected',
    webhooks: number,
  ): Promise<SimulatedCharge> {
    return this.api.post<SimulatedCharge>(SIMULATED_GATEWAY_ENDPOINTS.charge(code), {
      result,
      webhooks,
    });
  }
}
