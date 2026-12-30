/** Cuenta con la sesión abierta. */
export interface Account {
  readonly id: string;
  readonly email: string;
  readonly name?: string;
  /** `newcomer` aún no completa su nombre y su DNI. */
  readonly role: 'newcomer' | 'customer' | 'collaborator' | 'owner' | 'admin';
  readonly hasPassword: boolean;
}
