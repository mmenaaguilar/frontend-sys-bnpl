import { Component, input } from '@angular/core';
import type { Installment, InstallmentStatus, PlannedInstallment } from '@core/models/credit.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { INSTALLMENT_STATUS } from './installment-list.variable';

/** Calendario de cuotas. Sin estado, las muestra como un plan por aceptar. */
@Component({
  selector: 'app-installment-list',
  imports: [MoneyPipe, PeruDatePipe],
  templateUrl: './installment-list.component.html',
  styleUrl: './installment-list.component.css',
})
export class InstallmentListComponent {
  readonly installments = input.required<readonly (PlannedInstallment | Installment)[]>();
  protected readonly labels = INSTALLMENT_STATUS;

  protected statusOf(item: PlannedInstallment | Installment): InstallmentStatus | undefined {
    return 'status' in item ? item.status : undefined;
  }

  protected lateFeeOf(item: PlannedInstallment | Installment) {
    return 'lateFee' in item && item.lateFee.cents > 0 ? item.lateFee : undefined;
  }
}
