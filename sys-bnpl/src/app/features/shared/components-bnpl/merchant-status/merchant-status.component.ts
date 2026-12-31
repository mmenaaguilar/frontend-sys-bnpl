import { Component, computed, input } from '@angular/core';
import type { MerchantStatus } from '@core/models/merchant.model';
import { MerchantStatusPipe } from '@core/pipes/merchant-status.pipe';
import {
  BadgeGenericComponent,
  type BadgeTone,
} from '@shared/components-generic/badge-generic/badge-generic.component';

const TONES: Record<MerchantStatus, BadgeTone> = {
  pending: 'warning',
  active: 'success',
  suspended: 'danger',
  closed: 'neutral',
};

/** Estado de una tienda, con su color. */
@Component({
  selector: 'app-merchant-status',
  imports: [BadgeGenericComponent, MerchantStatusPipe],
  templateUrl: './merchant-status.component.html',
})
export class MerchantStatusComponent {
  readonly status = input.required<MerchantStatus>();
  protected readonly tone = computed(() => TONES[this.status()]);
}
