import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import type { MerchantSettings } from '@core/models/merchant.model';
import { toOrigin, webAddress, webOrigin } from '@core/utils/web-address';

export const MAX_ORIGINS = 5;

export const originControl = (value = '') =>
  new FormControl(value, { nonNullable: true, validators: [Validators.required, webOrigin] });

export const createMerchantForm = () =>
  new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: Validators.required }),
    webhookUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, webAddress],
    }),
    origins: new FormArray([originControl()]),
  });

export type MerchantForm = ReturnType<typeof createMerchantForm>;

/** Lo escrito, sin los sitios que quedaron vacíos. */
export const toMerchantSettings = (form: MerchantForm): MerchantSettings => {
  const { name, webhookUrl, origins } = form.getRawValue();
  return {
    name: name.trim(),
    returnOrigins: origins.map(toOrigin).filter(Boolean),
    webhookUrl: webhookUrl.trim(),
  };
};
