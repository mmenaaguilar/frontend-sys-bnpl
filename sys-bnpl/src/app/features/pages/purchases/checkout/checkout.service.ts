import { inject, Injectable } from '@angular/core';
import type { Credit, CreditPage, Quote } from '@core/models/credit.model';
import { ApiService } from '@core/services/api.service';
import { CHECKOUT_ENDPOINTS } from './checkout.variable';

/** Condiciones de una compra y su aceptación. */
@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private readonly api = inject(ApiService);

  getQuote(orderId: string): Promise<Quote> {
    return this.api.get<Quote>(CHECKOUT_ENDPOINTS.quote(orderId));
  }

  /** La compra que ya se creó para un pedido, si la hay. */
  async findCredit(orderId: string): Promise<Credit | undefined> {
    const { credits } = await this.api.get<CreditPage>(CHECKOUT_ENDPOINTS.creditOf(orderId));
    return credits.at(0);
  }

  /** Acepta las condiciones. Repetirlo devuelve el mismo crédito. */
  createCredit(orderId: string): Promise<{ readonly creditId: string }> {
    return this.api.post<{ creditId: string }>(CHECKOUT_ENDPOINTS.credits, {
      orderId,
      acceptsTerms: true,
    });
  }
}
