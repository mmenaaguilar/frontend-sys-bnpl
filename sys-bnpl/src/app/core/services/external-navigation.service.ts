import { Injectable } from '@angular/core';

/** Sale hacia una dirección que devolvió el backend. */
@Injectable({ providedIn: 'root' })
export class ExternalNavigationService {
  go(url: string): void {
    const { protocol } = new URL(url);
    if (protocol !== 'https:' && protocol !== 'http:') {
      throw new Error('La dirección no es una página web.');
    }
    window.location.assign(url);
  }
}
