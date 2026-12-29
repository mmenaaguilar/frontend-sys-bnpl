import { computed, Injectable, signal } from '@angular/core';

export interface Customer {
  readonly id: string;
  readonly name: string;
}

export const DEMO_CUSTOMERS: readonly Customer[] = [
  { id: 'ana', name: 'Ana Quispe' },
  { id: 'luis', name: 'Luis Rojas' },
  { id: 'rosa', name: 'Rosa Medina' },
];

const STORAGE_KEY = 'sys-bnpl.customer';

/** Cliente de prueba elegido. Es provisional: no comprueba quién es nadie. */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly customerId = signal(sessionStorage.getItem(STORAGE_KEY));

  readonly customer = computed(() => DEMO_CUSTOMERS.find(({ id }) => id === this.customerId()));

  signIn(customer: Customer): void {
    sessionStorage.setItem(STORAGE_KEY, customer.id);
    this.customerId.set(customer.id);
  }

  signOut(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.customerId.set(null);
  }
}
