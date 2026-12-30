import type { FormField } from '@core/models/form-field.model';

/** `autocomplete` cambia si el correo acompaña a una contraseña. */
const emailField = (value: string, autocomplete: 'email' | 'username'): FormField => ({
  id: 'email',
  label: 'Correo electrónico',
  value,
  type: 'email',
  autocomplete,
  maxlength: 254,
});

export const emailFields = (email: string): FormField[] => [emailField(email, 'email')];

export const passwordFields = (email: string): FormField[] => [
  emailField(email, 'username'),
  {
    id: 'password',
    label: 'Contraseña',
    type: 'password',
    autocomplete: 'current-password',
    maxlength: 128,
  },
];

export const CODE_FIELDS: FormField[] = [
  {
    id: 'code',
    label: 'Código',
    inputmode: 'numeric',
    autocomplete: 'one-time-code',
    pattern: '\\s*(\\d\\s*){6}',
    title: '6 números',
    isCode: true,
  },
];

export const PROFILE_FIELDS: FormField[] = [
  { id: 'name', label: 'Nombre y apellido', autocomplete: 'name', maxlength: 100 },
  {
    id: 'dni',
    label: 'DNI',
    inputmode: 'numeric',
    autocomplete: 'off',
    pattern: '\\d{8}',
    title: '8 números',
    maxlength: 8,
  },
];
