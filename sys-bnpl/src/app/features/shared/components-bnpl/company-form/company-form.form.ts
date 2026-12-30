import type { FormField, FormValues } from '@core/models/form-field.model';
import type { Company } from '@core/models/merchant.model';

/** Al aprobar la tienda, el RUC y la razón social ya no cambian. */
export const companyFields = (company: Company | undefined, isApproved: boolean): FormField[] => [
  {
    id: 'ruc',
    label: 'RUC',
    value: company?.ruc,
    inputmode: 'numeric',
    autocomplete: 'off',
    pattern: '\\d{11}',
    title: '11 números',
    maxlength: 11,
    isReadonly: isApproved,
  },
  {
    id: 'legal-name',
    label: 'Razón social',
    value: company?.legalName,
    autocomplete: 'organization',
    maxlength: 120,
    isReadonly: isApproved,
    help: isApproved
      ? 'El RUC y la razón social ya no cambian: los revisamos al aprobar la tienda.'
      : 'El nombre con el que tu empresa figura en la SUNAT.',
  },
  {
    id: 'address',
    label: 'Dirección fiscal',
    value: company?.address,
    autocomplete: 'street-address',
    maxlength: 200,
  },
  {
    id: 'phone',
    label: 'Teléfono',
    value: company?.phone,
    type: 'tel',
    autocomplete: 'tel',
    maxlength: 20,
  },
];

export const toCompany = (values: FormValues): Company => ({
  ruc: values['ruc'].trim(),
  legalName: values['legal-name'],
  address: values['address'],
  phone: values['phone'],
});
