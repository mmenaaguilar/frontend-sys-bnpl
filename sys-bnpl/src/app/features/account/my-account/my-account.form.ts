import type { FormField } from '@core/models/form-field.model';

export const PASSWORD_FIELDS: FormField[] = [
  {
    id: 'password',
    label: 'Contraseña nueva',
    type: 'password',
    autocomplete: 'new-password',
    minlength: 12,
    maxlength: 128,
    help: 'Mínimo 12 caracteres. Una frase es fácil de recordar.',
  },
];
