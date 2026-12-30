import { computed, inject, Injectable, signal } from '@angular/core';
import { ApiError } from '../api/api-error';
import type { Account } from '../api/api.models';
import { BnplApi } from '../api/bnpl-api';

/**
 * Quién tiene la sesión abierta, según el backend. El navegador guarda la
 * sesión en una cookie que esta aplicación no puede leer.
 */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly api = inject(BnplApi);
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

  requestCode(email: string): Promise<void> {
    return this.api.requestLoginCode(email);
  }

  async signIn(email: string, code: string): Promise<void> {
    this.current.set(await this.api.signIn(email, code));
  }

  async signInWithPassword(email: string, password: string): Promise<void> {
    this.current.set(await this.api.signInWithPassword(email, password));
  }

  async changePassword(password: string): Promise<void> {
    this.current.set(await this.api.changePassword(password));
  }

  async completeProfile(name: string, dni: string): Promise<void> {
    this.current.set(await this.api.completeProfile(name, dni));
  }

  async signOut(): Promise<void> {
    await this.api.signOut();
    this.clear();
  }

  /** Olvida la cuenta cuando el backend ya no reconoce la sesión. */
  clear(): void {
    this.current.set(undefined);
  }

  private async fetch(): Promise<void> {
    try {
      this.current.set(await this.api.getAccount());
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) this.loading = undefined;
    }
  }
}
