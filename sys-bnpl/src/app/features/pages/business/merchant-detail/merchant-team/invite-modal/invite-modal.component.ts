import { Component, inject, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MessagesService } from '@core/services/messages.service';
import { createSender } from '@core/utils/sender';
import { InputGenericComponent } from '@shared/components-generic/input-generic/input-generic.component';
import { MessageGenericComponent } from '@shared/components-generic/message-generic/message-generic.component';
import { ModalGenericComponent } from '@shared/components-generic/modal-generic/modal-generic.component';
import { MerchantTeamService } from '../merchant-team.service';
import { createInvitationForm } from './invite-modal.form';
import { INVITATION_FORM } from './invite-modal.variable';

/** Invita a un colaborador por su correo. */
@Component({
  selector: 'app-invite-modal',
  imports: [
    InputGenericComponent,
    MessageGenericComponent,
    ModalGenericComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './invite-modal.component.html',
})
export class InviteModalComponent {
  readonly merchantId = input.required<string>();
  readonly invited = output();
  readonly closed = output();
  protected readonly messages = inject(MessagesService);
  private readonly service = inject(MerchantTeamService);
  private readonly sender = createSender();
  protected readonly isSending = this.sender.isSending;
  protected readonly formId = INVITATION_FORM;
  protected readonly form = createInvitationForm();

  protected invite(): Promise<void> | void {
    if (this.form.invalid) return this.form.markAllAsTouched();
    return this.sender.send(async () => {
      await this.service.invite(this.merchantId(), this.form.getRawValue().email);
      this.messages.success(
        'Invitación creada. Copia el enlace y envíaselo: solo sirve con su correo.',
      );
      this.invited.emit();
    });
  }
}
