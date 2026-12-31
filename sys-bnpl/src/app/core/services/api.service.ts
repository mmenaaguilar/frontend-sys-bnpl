import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, type Observable } from 'rxjs';
import { ApiError } from '@core/utils/api-error';
import { environment } from '@environments/environment';

/** Peticiones al backend. Un fallo llega siempre como `ApiError`. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  get<T>(endpoint: string): Promise<T> {
    return this.send(this.http.get<T>(environment.apiUrl + endpoint));
  }

  post<T>(endpoint: string, body: object = {}): Promise<T> {
    return this.send(this.http.post<T>(environment.apiUrl + endpoint, body));
  }

  put<T>(endpoint: string, body: object): Promise<T> {
    return this.send(this.http.put<T>(environment.apiUrl + endpoint, body));
  }

  delete<T>(endpoint: string): Promise<T> {
    return this.send(this.http.delete<T>(environment.apiUrl + endpoint));
  }

  private async send<T>(request: Observable<T>): Promise<T> {
    try {
      return await firstValueFrom(request);
    } catch (error) {
      throw ApiError.from(error);
    }
  }
}
