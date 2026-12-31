import { inject, Injectable } from '@angular/core';
import type { Invitation } from '@core/models/merchant.model';
import { ApiService } from '@core/services/api.service';
import { INVITATION_ENDPOINTS } from './invitation.variable';

/** Invitación que recibió quien inició sesión. */
@Injectable({ providedIn: 'root' })
export class InvitationService {
  private readonly api = inject(ApiService);

  getInvitation(id: string): Promise<Invitation> {
    return this.api.get<Invitation>(INVITATION_ENDPOINTS.invitation(id));
  }

  acceptInvitation(id: string): Promise<{ readonly merchantId: string }> {
    return this.api.post<{ merchantId: string }>(INVITATION_ENDPOINTS.accept(id));
  }
}
