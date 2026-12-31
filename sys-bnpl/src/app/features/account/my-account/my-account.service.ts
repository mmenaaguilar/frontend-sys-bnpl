import { inject, Injectable } from '@angular/core';
import type { Account } from '@core/models/account.model';
import { ApiService } from '@core/services/api.service';
import { MY_ACCOUNT_ENDPOINTS } from './my-account.variable';

/** Cambios en la cuenta propia. */
@Injectable({ providedIn: 'root' })
export class MyAccountService {
  private readonly api = inject(ApiService);

  changePassword(password: string): Promise<Account> {
    return this.api.post<Account>(MY_ACCOUNT_ENDPOINTS.password, { password });
  }
}
