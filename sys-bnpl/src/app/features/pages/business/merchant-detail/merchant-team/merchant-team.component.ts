import { Component, inject, input, resource, signal } from '@angular/core';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { BusinessService } from '@core/services/business.service';
import { errorMessage } from '@core/utils/api-error';
import { FeedbackGenericComponent } from '@shared/components-generic/feedback-generic/feedback-generic.component';
import { FormGenericComponent } from '@shared/components-generic/form-generic/form-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { INVITATION_FIELDS } from './merchant-team.form';
import { MerchantTeamService } from './merchant-team.service';

/** Personas que ayudan al dueño a manejar la tienda. */
@Component({
  selector: 'app-merchant-team',
  imports: [FeedbackGenericComponent, StateGenericComponent, FormGenericComponent, PeruDatePipe],
  templateUrl: './merchant-team.component.html',
  styleUrl: './merchant-team.component.css',
})
export class MerchantTeamComponent {
  readonly merchantId = input.required<string>();
  private readonly service = inject(MerchantTeamService);
  private readonly business = inject(BusinessService);
  protected readonly team = resource({
    params: () => this.merchantId(),
    loader: ({ params }) => this.service.getTeam(params),
  });
  protected readonly invitationFields = INVITATION_FIELDS;
  protected readonly isSending = signal(false);
  protected readonly notice = signal('');
  protected readonly problem = signal('');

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
    this.problem.set('');
    this.notice.set('');
    try {
      await navigator.clipboard.writeText(link);
      this.notice.set('Enlace copiado.');
    } catch {
      this.problem.set('No pudimos copiarlo. Selecciona el enlace y cópialo tú.');
    }
  }

  private async send(action: () => Promise<string>): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.notice.set('');
    this.problem.set('');
    try {
      this.notice.set(await action());
      this.team.reload();
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
