import { path } from '@core/utils/path';

export const INVITATION_ENDPOINTS = {
  invitation: (id: string) => path`/business/invitations/${id}`,
  accept: (id: string) => path`/business/invitations/${id}/accept`,
};
