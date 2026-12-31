import { FormControl, FormGroup, Validators } from '@angular/forms';

/** Lo necesario para invitar a un colaborador. */
export const createInvitationForm = () =>
  new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });
