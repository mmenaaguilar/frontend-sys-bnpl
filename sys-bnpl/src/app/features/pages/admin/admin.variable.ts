import { path } from '@core/utils/path';

export const ADMIN_ENDPOINTS = {
  portfolio: path`/credits/portfolio`,
  merchants: path`/admin/merchants`,
  status: (id: string, action: string) => path`/admin/merchants/${id}/${action}`,
};
