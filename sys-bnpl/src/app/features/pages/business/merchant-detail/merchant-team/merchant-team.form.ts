import type { FormField } from '@core/models/form-field.model';

export const INVITATION_FIELDS: FormField[] = [
  { id: 'collaborator', label: 'Correo de la persona', type: 'email', maxlength: 254 },
];
