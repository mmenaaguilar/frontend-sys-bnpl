import { Component, inject, input, resource, signal } from '@angular/core';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { BusinessService } from '@core/services/business.service';
import { MessagesService } from '@core/services/messages.service';
import { errorMessage } from '@core/utils/api-error';
import { AvatarGenericComponent } from '@shared/components-generic/avatar-generic/avatar-generic.component';
import { FormGenericComponent } from '@shared/components-generic/form-generic/form-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { INVITATION_FIELDS } from './merchant-team.form';
import { MerchantTeamService } from './merchant-team.service';

/** Personas que ayudan al dueño a manejar la tienda. */
@Component({
  selector: 'app-merchant-team',
  imports: [AvatarGenericComponent, StateGenericComponent, FormGenericComponent, PeruDatePipe],
  templateUrl: './merchant-team.component.html',
  styleUrl: './merchant-team.component.css',
})
export class MerchantTeamComponent {
  readonly merchantId = input.required<string>();
  private readonly messages = inject(MessagesService);
  private readonly service = inject(MerchantTeamService);
  private readonly business = inject(BusinessService);
  protected readonly team = resource({
    params: () => this.merchantId(),
    loader: ({ params }) => this.service.getTeam(params),
  });
  protected readonly invitationFields = INVITATION_FIELDS;
  protected readonly isSending = signal(false);

  protected linkTo(invitationId: string): string {
    return `${location.origin}/invitations/${invitationId}`;
  }

  protected invite(email: string, form: FormGenericComponent): Promise<void> {
    return this.send(async () => {
      await this.service.invite(this.merchantId(), email);
      form.clear();
      return 'Invitación creada. Copia el enlace y envíaselo: solo sirve con su correo.';
    });
  }

  protected cancel(invitationId: string): Promise<void> {
    return this.send(async () => {
      await this.service.cancelInvitation(this.merchantId(), invitationId);
      return 'Invitación cancelada.';
    });
  }

  protected remove(accountId: string): Promise<void> {
    return this.send(async () => {
      await this.business.removeCollaborator(this.merchantId(), accountId);
      return 'Ya no maneja la tienda. Si conocía las claves, cámbialas.';
    });
  }

  protected async copy(link: string): Promise<void> {
    this.messages.clear();
    try {
      await navigator.clipboard.writeText(link);
      this.messages.success('Enlace copiado.');
    } catch {
      this.messages.error('No pudimos copiarlo. Selecciona el enlace y cópialo tú.');
    }
  }

  private async send(action: () => Promise<string>): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.messages.clear();
    try {
      this.messages.success(await action());
      this.team.reload();
    } catch (error) {
      this.messages.error(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
