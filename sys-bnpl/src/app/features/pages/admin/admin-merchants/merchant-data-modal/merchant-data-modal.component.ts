import { Component, input, output } from '@angular/core';
import type { Merchant } from '@core/models/merchant.model';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { ModalGenericComponent } from '@shared/components-generic/modal-generic/modal-generic.component';

/** Datos de una tienda y de su empresa, para decidir si se aprueba. */
@Component({
  selector: 'app-merchant-data-modal',
  imports: [ModalGenericComponent, PeruDatePipe],
  templateUrl: './merchant-data-modal.component.html',
  styleUrl: './merchant-data-modal.component.css',
})
export class MerchantDataModalComponent {
  readonly merchant = input.required<Merchant>();
  readonly closed = output();
}
