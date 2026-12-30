import { path } from '@core/utils/path';

export const MERCHANT_TEAM_ENDPOINTS = {
  team: (id: string) => path`/business/merchants/${id}/team`,
  invitations: (id: string) => path`/business/merchants/${id}/invitations`,
  invitation: (id: string, invitationId: string) =>
    path`/business/merchants/${id}/invitations/${invitationId}`,
};
