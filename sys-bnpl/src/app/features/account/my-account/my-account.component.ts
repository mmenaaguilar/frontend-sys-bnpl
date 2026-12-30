import { Component, computed, inject, signal } from '@angular/core';
import { SessionService } from '@core/services/session.service';
import { errorMessage } from '@core/utils/api-error';
import { FeedbackGenericComponent } from '@shared/components-generic/feedback-generic/feedback-generic.component';
import { FormGenericComponent } from '@shared/components-generic/form-generic/form-generic.component';
import { PASSWORD_FIELDS } from './my-account.form';
import { MyAccountService } from './my-account.service';

/** Datos de la cuenta y contraseña opcional. */
@Component({
  selector: 'app-my-account',
  imports: [FeedbackGenericComponent, FormGenericComponent],
  templateUrl: './my-account.component.html',
  styleUrl: './my-account.component.css',
})
export class MyAccountComponent {
  protected readonly fields = PASSWORD_FIELDS;
  protected readonly isSending = signal(false);
  protected readonly notice = signal('');
  protected readonly problem = signal('');
  private readonly service = inject(MyAccountService);
  private readonly session = inject(SessionService);
  protected readonly account = this.session.customer;
  protected readonly action = computed(() =>
    this.account()?.hasPassword ? 'Cambiar contraseña' : 'Crear contraseña',
  );

  protected async changePassword(password: string, form: FormGenericComponent): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.problem.set('');
    this.notice.set('');
    try {
      this.session.start(await this.service.changePassword(password));
      form.clear();
      this.notice.set('Contraseña guardada. Cerramos tu sesión en los demás dispositivos.');
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
