import type { MerchantOrder } from '@core/models/merchant.model';

/** Valor de `day` en la dirección para no filtrar por día. */
export const ALL_DAYS = 'all';

/** El aviso todavía no llegó a la tienda y se puede reenviar. */
export const canResend = ({ notice }: MerchantOrder): boolean =>
  !!notice && notice.status !== 'delivered';
