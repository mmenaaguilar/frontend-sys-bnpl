import { inject, Injectable } from '@angular/core';
import type { Account } from '@core/models/account.model';
import { path } from '@core/utils/path';
import { ApiService } from './api.service';

/** La cuenta de la sesión, para saber quién entró y para salir. */
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly api = inject(ApiService);

  /** Falla con 401 si nadie inició sesión. */
  getAccount(): Promise<Account> {
    return this.api.get<Account>(path`/auth/me`);
  }

  async signOut(): Promise<void> {
    await this.api.post(path`/auth/sign-out`);
  }
}
