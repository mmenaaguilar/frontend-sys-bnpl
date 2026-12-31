import { path } from '@core/utils/path';

export const MERCHANT_REGISTRATION_ENDPOINTS = {
  merchants: path`/business/merchants`,
};

/** `id` del formulario de cada paso, para enviarlo desde un botón de afuera. */
export const REGISTRATION_FORMS = { company: 'company-form', store: 'store-form' };
