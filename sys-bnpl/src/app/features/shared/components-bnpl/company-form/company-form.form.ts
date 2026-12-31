import { FormControl, FormGroup, Validators } from '@angular/forms';
import type { Company } from '@core/models/merchant.model';

const text = (...rules: (typeof Validators.required)[]) =>
  new FormControl('', { nonNullable: true, validators: [Validators.required, ...rules] });

export const createCompanyForm = () =>
  new FormGroup({
    ruc: text(Validators.pattern(/^\s*\d{11}\s*$/)),
    legalName: text(),
    address: text(),
    phone: text(),
  });

export type CompanyForm = ReturnType<typeof createCompanyForm>;

export const toCompany = (form: CompanyForm): Company => {
  const { ruc, legalName, address, phone } = form.getRawValue();
  return {
    ruc: ruc.trim(),
    legalName: legalName.trim(),
    address: address.trim(),
    phone: phone.trim(),
  };
};
