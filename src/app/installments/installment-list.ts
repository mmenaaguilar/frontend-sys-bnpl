import { Component, input } from '@angular/core';
import type { Installment, InstallmentStatus, PlannedInstallment } from '../core/api/api.models';
import { MoneyPipe } from '../core/format/money.pipe';
import { PeruDatePipe } from '../core/format/peru-date.pipe';

const LABELS: Record<InstallmentStatus, string> = {
  pending: 'Pendiente',
  overdue: 'Atrasada',
  paid: 'Pagada',
  cancelled: 'Anulada',
};

/** Calendario de cuotas. Sin estado, las muestra como un plan por aceptar. */
@Component({
  selector: 'app-installment-list',
  imports: [MoneyPipe, PeruDatePipe],
  template: `
    <ol>
      @for (item of installments(); track item.number) {
        <li [class]="statusOf(item) ?? (item.number === 1 ? 'first' : '')">
          <span>Cuota {{ item.number }}</span>
          <strong>{{ item.amount | money }}</strong>
          <span>{{ !statusOf(item) && item.number === 1 ? 'Hoy' : (item.dueAt | peruDate) }}</span>
          @if (statusOf(item); as status) {
            <span class="status">{{ labels[status] }}</span>
          }
          @if (lateFeeOf(item); as fee) {
            <span>Mora: {{ fee | money }}</span>
          }
        </li>
      }
    </ol>
  `,
  styles: `
    ol {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
      gap: 1rem 0.75rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: grid;
      align-content: start;
      padding-top: 0.75rem;
      border-top: 6px solid var(--line);
      font-size: 0.9375rem;
      color: var(--ink-soft);
    }

    strong {
      font-size: 1.125rem;
      font-variant-numeric: tabular-nums;
      color: var(--ink);
    }

    .status {
      font-weight: 600;
      color: var(--ink);
    }

    .first {
      border-color: var(--brand);
    }

    .paid {
      border-color: var(--success);
    }

    .paid .status {
      color: var(--success);
    }

    .overdue {
      border-color: var(--danger);
    }

    .overdue .status {
      color: var(--danger);
    }
  `,
})
export class InstallmentList {
  readonly installments = input.required<readonly (PlannedInstallment | Installment)[]>();
  protected readonly labels = LABELS;

  protected statusOf(item: PlannedInstallment | Installment): InstallmentStatus | undefined {
    return 'status' in item ? item.status : undefined;
  }

  protected lateFeeOf(item: PlannedInstallment | Installment) {
    return 'lateFee' in item && item.lateFee.cents > 0 ? item.lateFee : undefined;
  }
}
