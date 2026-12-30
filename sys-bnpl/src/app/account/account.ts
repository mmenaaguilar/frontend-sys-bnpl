import { Component, computed, inject, signal } from '@angular/core';
import { errorMessage } from '../core/api/api-error';
import { Session } from '../core/session/session';

/** Datos de la cuenta y contraseña opcional. */
@Component({
  selector: 'app-account',
  templateUrl: './account.html',
  styleUrl: '../login/login.css',
})
export class AccountPage {
  protected readonly isSending = signal(false);
  protected readonly notice = signal('');
  protected readonly problem = signal('');
  private readonly session = inject(Session);
  protected readonly account = this.session.customer;
  protected readonly action = computed(() =>
    this.account()?.hasPassword ? 'Cambiar contraseña' : 'Crear contraseña',
  );

  protected async changePassword(event: Event, field: HTMLInputElement): Promise<void> {
    event.preventDefault();
    if (this.isSending()) return;
    this.isSending.set(true);
    this.problem.set('');
    this.notice.set('');
    try {
      await this.session.changePassword(field.value);
      field.value = '';
      this.notice.set('Contraseña guardada. Cerramos tu sesión en los demás dispositivos.');
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
