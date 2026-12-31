import { Component, computed, inject } from '@angular/core';
import { AccountRolePipe } from '@core/pipes/account-role.pipe';
import { MessagesService } from '@core/services/messages.service';
import { SessionService } from '@core/services/session.service';
import { createSender } from '@core/utils/sender';
import { createSignOut } from '@core/utils/sign-out';
import { AvatarGenericComponent } from '@shared/components-generic/avatar-generic/avatar-generic.component';
import { FormGenericComponent } from '@shared/components-generic/form-generic/form-generic.component';
import { PASSWORD_FIELDS } from './my-account.form';
import { MyAccountService } from './my-account.service';

/** Datos de la cuenta, contraseña opcional y cierre de la sesión. */
@Component({
  selector: 'app-my-account',
  imports: [AccountRolePipe, AvatarGenericComponent, FormGenericComponent],
  templateUrl: './my-account.component.html',
  styleUrl: './my-account.component.css',
})
export class MyAccountComponent {
  protected readonly fields = PASSWORD_FIELDS;
  private readonly messages = inject(MessagesService);
  private readonly service = inject(MyAccountService);
  private readonly session = inject(SessionService);
  private readonly sender = createSender();
  protected readonly isSending = this.sender.isSending;
  protected readonly signOut = createSignOut();
  protected readonly account = this.session.customer;
  protected readonly action = computed(() =>
    this.account()?.hasPassword ? 'Cambiar contraseña' : 'Crear contraseña',
  );

  protected changePassword(password: string, form: FormGenericComponent): Promise<void> {
    return this.sender.send(async () => {
      this.session.start(await this.service.changePassword(password));
      form.clear();
      this.messages.success('Contraseña guardada. Cerramos tu sesión en los demás dispositivos.');
    });
  }
}
