import { path } from '@core/utils/path';

export const CREDIT_DETAIL_ENDPOINTS = {
  verify: (reference: string) => path`/payments/${reference}/verify`,
};
