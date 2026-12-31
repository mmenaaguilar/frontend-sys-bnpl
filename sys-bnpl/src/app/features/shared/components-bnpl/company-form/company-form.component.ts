import { Component, computed, input, output } from '@angular/core';
import type { FormValues } from '@core/models/form-field.model';
import type { Company } from '@core/models/merchant.model';
import { FormGenericComponent } from '@shared/components-generic/form-generic/form-generic.component';
import { companyFields, toCompany } from './company-form.form';

/** Datos de la empresa que vende. */
@Component({
  selector: 'app-company-form',
  imports: [FormGenericComponent],
  templateUrl: './company-form.component.html',
})
export class CompanyFormComponent {
  readonly company = input<Company>();
  readonly action = input<string>();
  readonly formId = input<string>();
  readonly isApproved = input(false);
  readonly isSending = input(false);
  readonly send = output<Company>();
  protected readonly fields = computed(() => companyFields(this.company(), this.isApproved()));

  protected submit(values: FormValues): void {
    this.send.emit(toCompany(values));
  }
}
