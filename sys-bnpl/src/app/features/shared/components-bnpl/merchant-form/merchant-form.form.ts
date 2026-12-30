import type { FormField, FormValues } from '@core/models/form-field.model';
import type { MerchantSettings } from '@core/models/merchant.model';

export const merchantFields = (settings?: MerchantSettings): FormField[] => [
  { id: 'name', label: 'Nombre de la tienda', value: settings?.name, maxlength: 60 },
  {
    id: 'origins',
    label: 'Sitios de retorno',
    value: settings?.returnOrigins.join('\n'),
    rows: 3,
    placeholder: 'https://mitienda.pe',
    help: 'Uno por línea, hasta 5. Solo devolveremos a tus clientes a estos sitios.',
  },
  {
    id: 'webhook',
    label: 'Dirección de avisos',
    value: settings?.webhookUrl,
    type: 'url',
    maxlength: 500,
    placeholder: 'https://mitienda.pe/avisos',
    help: 'Aquí te avisamos cuando una compra se aprueba o se anula.',
  },
];

export const toMerchantSettings = (values: FormValues): MerchantSettings => ({
  name: values['name'],
  returnOrigins: values['origins'].split(/\s+/).filter(Boolean),
  webhookUrl: values['webhook'].trim(),
});
