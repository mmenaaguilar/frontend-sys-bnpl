import { inject, Injectable } from '@angular/core';
import type { Account } from '@core/models/account.model';
import { ApiService } from '@core/services/api.service';
import { LOGIN_ENDPOINTS } from './login.variable';

/** Formas de entrar y datos de la primera vez. */
@Injectable({ providedIn: 'root' })
export class LoginService {
  private readonly api = inject(ApiService);

  /** Formas de entrar que están activas en el backend. */
  getLoginMethods(): Promise<string[]> {
    return this.api.get<string[]>(LOGIN_ENDPOINTS.methods);
  }

  async requestLoginCode(email: string): Promise<void> {
    await this.api.post(LOGIN_ENDPOINTS.code, { email });
  }

  signIn(email: string, code: string): Promise<Account> {
    return this.api.post<Account>(LOGIN_ENDPOINTS.session, { email, code });
  }

  signInWithPassword(email: string, password: string): Promise<Account> {
    return this.api.post<Account>(LOGIN_ENDPOINTS.session, { email, password });
  }

  completeProfile(name: string, dni: string): Promise<Account> {
    return this.api.post<Account>(LOGIN_ENDPOINTS.profile, { name, dni });
  }
}
