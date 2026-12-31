import { Component, computed, input, output } from '@angular/core';
import type { FormValues } from '@core/models/form-field.model';
import type { MerchantSettings } from '@core/models/merchant.model';
import { FormGenericComponent } from '@shared/components-generic/form-generic/form-generic.component';
import { merchantFields, toMerchantSettings } from './merchant-form.form';

/** Nombre y direcciones de una tienda, nueva o ya registrada. */
@Component({
  selector: 'app-merchant-form',
  imports: [FormGenericComponent],
  templateUrl: './merchant-form.component.html',
})
export class MerchantFormComponent {
  readonly settings = input<MerchantSettings>();
  readonly action = input<string>();
  readonly formId = input<string>();
  readonly isSending = input(false);
  readonly send = output<MerchantSettings>();
  protected readonly fields = computed(() => merchantFields(this.settings()));

  protected submit(values: FormValues): void {
    this.send.emit(toMerchantSettings(values));
  }
}
