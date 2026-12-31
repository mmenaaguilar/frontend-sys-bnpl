import { inject, Injectable } from '@angular/core';
import type { Team } from '@core/models/merchant.model';
import { ApiService } from '@core/services/api.service';
import { MERCHANT_TEAM_ENDPOINTS } from './merchant-team.variable';

/** Colaboradores e invitaciones de una tienda. */
@Injectable({ providedIn: 'root' })
export class MerchantTeamService {
  private readonly api = inject(ApiService);

  getTeam(id: string): Promise<Team> {
    return this.api.get<Team>(MERCHANT_TEAM_ENDPOINTS.team(id));
  }

  /** Repetir el correo reemplaza la invitación anterior. */
  async invite(id: string, email: string): Promise<void> {
    await this.api.post(MERCHANT_TEAM_ENDPOINTS.invitations(id), { email });
  }

  async cancelInvitation(id: string, invitationId: string): Promise<void> {
    await this.api.delete(MERCHANT_TEAM_ENDPOINTS.invitation(id, invitationId));
  }
}
