import { computed, inject, Injectable, signal } from '@angular/core';
import type { Account } from '@core/models/account.model';
import { ApiError } from '@core/utils/api-error';
import { AccountService } from './account.service';

/**
 * Quién tiene la sesión abierta, según el backend. El navegador guarda la
 * sesión en una cookie que esta aplicación no puede leer.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly service = inject(AccountService);
  private readonly current = signal<Account | undefined>(undefined);
  private loading: Promise<void> | undefined;

  readonly account = this.current.asReadonly();
  /** Cualquier cuenta con sus datos completos puede comprar. */
  readonly customer = computed(() => {
    const account = this.current();
    return account?.name && account.role !== 'newcomer' ? account : undefined;
  });

  readonly managesStores = computed(() => {
    const role = this.customer()?.role;
    return role !== undefined && role !== 'customer';
  });

  readonly admin = computed(() => this.current()?.role === 'admin');

  /** Pregunta una sola vez. Si no hay conexión, la próxima vez reintenta. */
  load(): Promise<void> {
    this.loading ??= this.fetch();
    return this.loading;
  }

  /** Vuelve a pedir la cuenta, por si cambió su rol. */
  refresh(): Promise<void> {
    this.loading = this.fetch();
    return this.loading;
  }

  /** Guarda la cuenta que devolvió el backend al entrar o al cambiar sus datos. */
  start(account: Account): void {
    this.current.set(account);
  }

  async signOut(): Promise<void> {
    await this.service.signOut();
    this.clear();
  }

  /** Olvida la cuenta cuando el backend ya no reconoce la sesión. */
  clear(): void {
    this.current.set(undefined);
  }

  private async fetch(): Promise<void> {
    try {
      this.current.set(await this.service.getAccount());
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) this.loading = undefined;
    }
  }
}
