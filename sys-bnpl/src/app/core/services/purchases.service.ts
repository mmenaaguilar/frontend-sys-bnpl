import { inject, Injectable } from '@angular/core';
import type { Credit } from '@core/models/credit.model';
import type { Order } from '@core/models/order.model';
import type { ChargeOutcome } from '@core/models/payment.model';
import { path } from '@core/utils/path';
import { ApiService } from './api.service';

/** Lo que comparten las pantallas de compras: pedidos, compras y pagos. */
@Injectable({ providedIn: 'root' })
export class PurchasesService {
  private readonly api = inject(ApiService);

  getOrder(orderId: string): Promise<Order> {
    return this.api.get<Order>(path`/orders/${orderId}`);
  }

  getCredits(): Promise<Credit[]> {
    return this.api.get<Credit[]>(path`/credits`);
  }

  getCredit(creditId: string): Promise<Credit> {
    return this.api.get<Credit>(path`/credits/${creditId}`);
  }

  /** Códigos de los medios de pago activos. */
  getPaymentMethods(): Promise<string[]> {
    return this.api.get<string[]>(path`/payments/methods`);
  }

  startPayment(creditId: string, installment: number, method: string): Promise<ChargeOutcome> {
    return this.api.post<ChargeOutcome>(
      path`/credits/${creditId}/installments/${installment}/payment`,
      { method },
    );
  }
}
