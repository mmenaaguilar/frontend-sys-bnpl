import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiError } from './api-error';
import type {
  Account,
  ChargeOutcome,
  Company,
  Credit,
  CreditProfile,
  Invitation,
  ManagedMerchant,
  Merchant,
  MerchantActivity,
  MerchantCredentials,
  MerchantSettings,
  Order,
  Portfolio,
  Quote,
  SimulatedCharge,
  Team,
  TestDelivery,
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

  /** Tiendas que maneja quien inició sesión, propias o como colaborador. */
  getMerchants(): Promise<ManagedMerchant[]> {
    return this.send(this.http.get<ManagedMerchant[]>(path`/business/merchants`));
  }

  getTeam(id: string): Promise<Team> {
    return this.send(this.http.get<Team>(path`/business/merchants/${id}/team`));
  }

  /** Repetir el correo reemplaza la invitación anterior. */
  async invite(id: string, email: string): Promise<void> {
    await this.send(this.http.post(path`/business/merchants/${id}/invitations`, { email }));
  }

  async cancelInvitation(id: string, invitationId: string): Promise<void> {
    await this.send(this.http.delete(path`/business/merchants/${id}/invitations/${invitationId}`));
  }

  /** Lo hace el dueño, o el propio colaborador para salir. */
  async removeCollaborator(id: string, accountId: string): Promise<void> {
    await this.send(this.http.delete(path`/business/merchants/${id}/collaborators/${accountId}`));
  }

  getInvitation(id: string): Promise<Invitation> {
    return this.send(this.http.get<Invitation>(path`/business/invitations/${id}`));
  }

  acceptInvitation(id: string): Promise<{ readonly merchantId: string }> {
    return this.send(
      this.http.post<{ merchantId: string }>(path`/business/invitations/${id}/accept`, {}),
    );
  }

  /** Con la primera, un cliente pasa a ser dueño. */
  registerMerchant(
    settings: MerchantSettings & { readonly company: Company },
  ): Promise<MerchantCredentials & { readonly merchant: Merchant }> {
    return this.send(
      this.http.post<MerchantCredentials & { merchant: Merchant }>(
        path`/business/merchants`,
        settings,
      ),
    );
  }

  updateMerchant(id: string, settings: MerchantSettings): Promise<Merchant> {
    return this.send(this.http.put<Merchant>(path`/business/merchants/${id}`, settings));
  }

  updateCompany(id: string, company: Company): Promise<Merchant> {
    return this.send(this.http.put<Merchant>(path`/business/merchants/${id}/company`, company));
  }

  /** Desvincula la tienda para siempre. */
  closeMerchant(id: string): Promise<Merchant> {
    return this.send(this.http.post<Merchant>(path`/business/merchants/${id}/close`, {}));
  }

  /** Crea otra clave y la anterior deja de servir. */
  renewCredential(id: string, name: 'key' | 'webhook-secret'): Promise<MerchantCredentials> {
    return this.send(
      this.http.post<MerchantCredentials>(path`/business/merchants/${id}/${name}`, {}),
    );
  }

  getMerchantActivity(id: string): Promise<MerchantActivity> {
    return this.send(this.http.get<MerchantActivity>(path`/business/merchants/${id}/activity`));
  }

  async resendNotice(id: string, noticeId: string): Promise<void> {
    await this.send(this.http.post(path`/business/merchants/${id}/notices/${noticeId}/resend`, {}));
  }

  sendTestNotice(id: string): Promise<TestDelivery> {
    return this.send(this.http.post<TestDelivery>(path`/business/merchants/${id}/test-notice`, {}));
  }

  getPortfolio(): Promise<Portfolio> {
    return this.send(this.http.get<Portfolio>(path`/credits/portfolio`));
  }

  /** Todas las tiendas. Solo para el administrador. */
  getAllMerchants(): Promise<Merchant[]> {
    return this.send(this.http.get<Merchant[]>(path`/admin/merchants`));
  }

  /** `activate` aprueba una tienda nueva o reactiva una suspendida. */
  changeMerchantStatus(id: string, action: 'activate' | 'suspend'): Promise<Merchant> {
    return this.send(this.http.post<Merchant>(path`/admin/merchants/${id}/${action}`, {}));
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
