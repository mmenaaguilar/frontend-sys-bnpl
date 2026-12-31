import { Component, computed, effect, input, output, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import type { Company } from '@core/models/merchant.model';
import { isSame } from '@core/utils/is-same';
import { InputGenericComponent } from '@shared/components-generic/input-generic/input-generic.component';
import { createCompanyForm, toCompany } from './company-form.form';

/** Datos de la empresa que vende. */
@Component({
  selector: 'app-company-form',
  imports: [InputGenericComponent, ReactiveFormsModule],
  templateUrl: './company-form.component.html',
  styleUrl: './company-form.component.css',
})
export class CompanyFormComponent {
  readonly company = input<Company>();
  readonly action = input.required<string>();
  /** Al aprobar la tienda, el RUC y la razón social ya no cambian. */
  readonly isApproved = input(false);
  readonly isSending = input(false);
  readonly send = output<Company>();
  protected readonly form = createCompanyForm();
  private readonly written = toSignal(this.form.valueChanges);
  /** Solo cambia si cambian sus datos, para no borrar lo que se está escribiendo. */
  private readonly saved = computed<Company>(
    () => {
      const { ruc = '', legalName = '', address = '', phone = '' } = this.company() ?? {};
      return { ruc, legalName, address, phone };
    },
    { equal: isSame },
  );
  protected readonly isChanged = computed(() => {
    this.written();
    return !isSame(toCompany(this.form), this.saved());
  });

  constructor() {
    effect(() => {
      const saved = this.saved();
      untracked(() => this.form.reset(saved));
    });
  }

  protected submit(): void {
    if (this.isSending()) return;
    if (this.form.invalid) return this.form.markAllAsTouched();
    this.send.emit(toCompany(this.form));
  }
}
