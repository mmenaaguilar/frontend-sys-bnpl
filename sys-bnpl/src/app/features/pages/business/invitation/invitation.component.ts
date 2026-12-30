import { Component, inject, input, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { MessagesService } from '@core/services/messages.service';
import { SessionService } from '@core/services/session.service';
import { errorMessage } from '@core/utils/api-error';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { InvitationService } from './invitation.service';

/** Invitación para colaborar en una tienda. */
@Component({
  selector: 'app-invitation',
  imports: [NoticeGenericComponent, StateGenericComponent, PeruDatePipe],
  templateUrl: './invitation.component.html',
  styleUrl: './invitation.component.css',
})
export class InvitationComponent {
  readonly id = input.required<string>();
  private readonly messages = inject(MessagesService);
  private readonly service = inject(InvitationService);
  private readonly router = inject(Router);
  protected readonly session = inject(SessionService);
  protected readonly invitation = resource({
    params: () => this.id(),
    loader: ({ params }) => this.service.getInvitation(params),
  });
  protected readonly isSending = signal(false);
  protected readonly errorMessage = errorMessage;

  protected async accept(): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.messages.clear();
    try {
      const { merchantId } = await this.service.acceptInvitation(this.id());
      await this.session.refresh();
      await this.router.navigate(['/business', merchantId]);
    } catch (error) {
      this.messages.error(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
