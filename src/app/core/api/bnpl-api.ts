import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiError } from './api-error';
import type {
  Account,
  ChargeOutcome,
  Credit,
  CreditProfile,
  Order,
  Quote,
  SimulatedCharge,
} from './api.models';

const path = (parts: TemplateStringsArray, ...values: (string | number)[]) =>
  `${environment.apiUrl}${String.raw({ raw: parts }, ...values.map((value) => encodeURIComponent(value)))}`;

/** Peticiones al backend. Un fallo llega siempre como `ApiError`. */
@Injectable({ providedIn: 'root' })
export class BnplApi {
  private readonly http = inject(HttpClient);

  /** Falla con 401 si nadie inició sesión. */
  getAccount(): Promise<Account> {
    return this.send(this.http.get<Account>(path`/auth/me`));
  }

  /** Formas de entrar que están activas en el backend. */
  getLoginMethods(): Promise<string[]> {
    return this.send(this.http.get<string[]>(path`/auth/methods`));
  }

  async requestLoginCode(email: string): Promise<void> {
    await this.send(this.http.post(path`/auth/code`, { email }));
  }

  signIn(email: string, code: string): Promise<Account> {
    return this.send(this.http.post<Account>(path`/auth/session`, { email, code }));
  }

  signInWithPassword(email: string, password: string): Promise<Account> {
    return this.send(this.http.post<Account>(path`/auth/session`, { email, password }));
  }

  changePassword(password: string): Promise<Account> {
    return this.send(this.http.post<Account>(path`/auth/password`, { password }));
  }

  completeProfile(name: string, dni: string): Promise<Account> {
    return this.send(this.http.post<Account>(path`/auth/profile`, { name, dni }));
  }

  async signOut(): Promise<void> {
    await this.send(this.http.post(path`/auth/sign-out`, {}));
  }

  getOrder(orderId: string): Promise<Order> {
    return this.send(this.http.get<Order>(path`/orders/${orderId}`));
  }

  getQuote(orderId: string): Promise<Quote> {
    return this.send(this.http.get<Quote>(path`/orders/${orderId}/quote`));
  }

  getCredits(): Promise<Credit[]> {
    return this.send(this.http.get<Credit[]>(path`/credits`));
  }

  getCreditProfile(): Promise<CreditProfile> {
    return this.send(this.http.get<CreditProfile>(path`/credit-profile`));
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

  /** Códigos de los medios de pago activos. */
  getPaymentMethods(): Promise<string[]> {
    return this.send(this.http.get<string[]>(path`/payments/methods`));
  }

  startPayment(creditId: string, installment: number, method: string): Promise<ChargeOutcome> {
    return this.send(
      this.http.post<ChargeOutcome>(
        path`/credits/${creditId}/installments/${installment}/payment`,
        { method },
      ),
    );
  }

  /** Pide al backend que consulte a la pasarela un pago en espera. */
  async verifyPayment(reference: string): Promise<void> {
    await this.send(this.http.post(path`/payments/${reference}/verify`, {}));
  }

  getSimulatedCharge(code: string): Promise<SimulatedCharge> {
    return this.send(this.http.get<SimulatedCharge>(path`/simulated-gateway/charges/${code}`));
  }

  /** `webhooks` indica cuántas veces la pasarela avisa a sys-bnpl. */
  resolveSimulatedCharge(
    code: string,
    result: 'approved' | 'rejected',
    webhooks: number,
  ): Promise<SimulatedCharge> {
    return this.send(
      this.http.post<SimulatedCharge>(path`/simulated-gateway/charges/${code}`, {
        result,
        webhooks,
      }),
    );
  }

  private async send<T>(request: Observable<T>): Promise<T> {
    try {
      return await firstValueFrom(request);
    } catch (error) {
      throw ApiError.from(error);
    }
  }
}
