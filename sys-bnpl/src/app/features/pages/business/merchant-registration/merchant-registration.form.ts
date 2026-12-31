import { FormControl, FormGroup, Validators } from '@angular/forms';

const text = (...rules: (typeof Validators.required)[]) =>
  new FormControl('', { nonNullable: true, validators: [Validators.required, ...rules] });

/** Lo necesario para crear una tienda. Las direcciones se completan después, en sus ajustes. */
export const createRegistrationForm = () =>
  new FormGroup({
    ruc: text(Validators.pattern(/^\s*\d{11}\s*$/)),
    legalName: text(),
    address: text(),
    phone: text(),
    name: text(),
  });
