import { Pipe, type PipeTransform } from '@angular/core';
import type { Account } from '@core/models/account.model';

const LABELS: Record<Account['role'], string> = {
  newcomer: 'Cuenta nueva',
  customer: 'Cliente',
  collaborator: 'Colaborador',
  owner: 'Dueño de tienda',
  admin: 'Administrador',
};

/** Nombre del rol de una cuenta. */
@Pipe({ name: 'accountRole' })
export class AccountRolePipe implements PipeTransform {
  transform(role: Account['role']): string {
    return LABELS[role];
  }
}
