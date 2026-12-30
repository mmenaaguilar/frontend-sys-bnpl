import { Component, computed, inject, signal } from '@angular/core';
import { SessionService } from '@core/services/session.service';
import { errorMessage } from '@core/utils/api-error';
import { MyAccountService } from './my-account.service';

/** Datos de la cuenta y contraseña opcional. */
@Component({
  selector: 'app-my-account',
  templateUrl: './my-account.component.html',
  styleUrl: '../login/login.component.css',
})
export class MyAccountComponent {
  protected readonly isSending = signal(false);
  protected readonly notice = signal('');
  protected readonly problem = signal('');
  private readonly service = inject(MyAccountService);
  private readonly session = inject(SessionService);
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
      this.session.start(await this.service.changePassword(field.value));
      field.value = '';
      this.notice.set('Contraseña guardada. Cerramos tu sesión en los demás dispositivos.');
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
