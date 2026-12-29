import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, type Observable } from 'rxjs';
import { ApiError } from './api-error';
import type { ChargeOutcome, Credit, Order, PaymentHistory, Quote } from './api.models';

/** Único medio de pago disponible hasta conectar las pasarelas reales. */
const PAYMENT_METHOD = 'simulated';

const path = (parts: TemplateStringsArray, ...values: (string | number)[]) =>
  `/api${String.raw({ raw: parts }, ...values.map((value) => encodeURIComponent(value)))}`;

/** Peticiones al backend. Un fallo llega siempre como `ApiError`. */
@Injectable({ providedIn: 'root' })
export class BnplApi {
  private readonly http = inject(HttpClient);

  getOrder(orderId: string): Promise<Order> {
    return this.send(this.http.get<Order>(path`/orders/${orderId}`));
  }

  getQuote(orderId: string): Promise<Quote> {
    return this.send(this.http.get<Quote>(path`/orders/${orderId}/quote`));
  }

  getCredits(): Promise<Credit[]> {
    return this.send(this.http.get<Credit[]>(path`/credits`));
  }

  getCredit(creditId: string): Promise<Credit> {
    return this.send(this.http.get<Credit>(path`/credits/${creditId}`));
  }

  /** Acepta las condiciones. Repetirlo devuelve el mismo crédito. */
  createCredit(orderId: string): Promise<{ readonly creditId: string }> {
    return this.send(
      this.http.post<{ creditId: string }>(path`/credits`, { orderId, acceptsTerms: true }),
    );
  }

  startPayment(creditId: string, installment: number): Promise<ChargeOutcome> {
    return this.send(
      this.http.post<ChargeOutcome>(
        path`/credits/${creditId}/installments/${installment}/payment`,
        { method: PAYMENT_METHOD },
      ),
    );
  }

  /** Devuelve `undefined` si nunca se intentó pagar la cuota. */
  async getPayment(creditId: string, installment: number): Promise<PaymentHistory | undefined> {
    try {
      return await this.send(
        this.http.get<PaymentHistory>(path`/payments/${`installment:${creditId}:${installment}`}`),
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined;
      throw error;
    }
  }

  private async send<T>(request: Observable<T>): Promise<T> {
    try {
      return await firstValueFrom(request);
    } catch (error) {
      throw ApiError.from(error);
    }
  }
}
