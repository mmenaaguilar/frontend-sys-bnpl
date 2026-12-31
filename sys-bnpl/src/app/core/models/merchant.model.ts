import type { Money } from './money.model';
import type { Order } from './order.model';

export interface MerchantSettings {
  readonly name: string;
  /** Sitios de la tienda a los que se puede devolver al cliente. Vacío hasta que se completan. */
  readonly returnOrigins: readonly string[];
  /** Dirección de la tienda que recibe los avisos. Vacía hasta que se completa. */
  readonly webhookUrl: string;
}

/** `closed`: su dueño la desvinculó. */
export type MerchantStatus = 'pending' | 'active' | 'suspended' | 'closed';

export interface Company {
  readonly ruc: string;
  /** Razón social. */
  readonly legalName: string;
  /** Dirección fiscal. */
  readonly address: string;
  readonly phone: string;
}

export interface Merchant extends MerchantSettings {
  readonly id: string;
  /** Últimos caracteres de la clave secreta. */
  readonly keyHint: string;
  readonly status: MerchantStatus;
  /** Falta en las tiendas de prueba y en las registradas antes de pedirlo. */
  readonly company?: Company;
  readonly createdAt: string;
}

/** Tienda que maneja quien inició sesión. */
export interface ManagedMerchant extends Merchant {
  readonly access: 'owner' | 'collaborator';
}

export interface Team {
  readonly collaborators: readonly {
    readonly accountId: string;
    readonly email: string;
    readonly name?: string;
    readonly addedAt: string;
  }[];
  /** Las que aún no aceptan. */
  readonly invitations: readonly {
    readonly id: string;
    readonly email: string;
    readonly expiresAt: string;
  }[];
}

export interface Invitation {
  readonly merchantName: string;
  readonly expiresAt: string;
}

/** Claves recién creadas. El backend no las vuelve a mostrar. */
export interface MerchantCredentials {
  readonly key?: string;
  readonly webhookSecret?: string;
}

export interface MerchantOrder {
  readonly id: string;
  readonly merchantOrderId: string;
  readonly description: string;
  readonly status: Order['status'];
  readonly createdAt: string;
  readonly amount: Money;
  readonly commission: Money;
  readonly net: Money;
  readonly notice?: {
    readonly id: string;
    readonly status: 'delivered' | 'waiting' | 'failed';
    readonly failures: number;
  };
}

export interface MerchantActivity {
  readonly commissionPercent: number;
  readonly totals: {
    readonly sales: Money;
    readonly returns: Money;
    readonly commission: Money;
    readonly net: Money;
  };
}

export interface OrderSearch {
  readonly page: number;
  readonly size: number;
  /** Solo los de ese día en Perú, como `2026-12-30`. */
  readonly day?: string;
}

export interface MerchantOrderPage {
  readonly orders: readonly MerchantOrder[];
  /** Cuántos hay en todas las páginas. */
  readonly total: number;
}

export interface TestDelivery {
  readonly delivered: boolean;
  /** Código con que respondió la tienda, si respondió. */
  readonly status?: number;
}
