import { Component, inject, resource, signal } from '@angular/core';
import { MERCHANT_STATUS } from '../business/merchant-status';
import { errorMessage } from '../core/api/api-error';
import { BnplApi } from '../core/api/bnpl-api';
import { MoneyPipe } from '../core/format/money.pipe';
import { PeruDatePipe } from '../core/format/peru-date.pipe';

/** Resumen del negocio y aprobación de tiendas. */
@Component({
  selector: 'app-admin',
  imports: [MoneyPipe, PeruDatePipe],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  private readonly api = inject(BnplApi);
  protected readonly portfolio = resource({ loader: () => this.api.getPortfolio() });
  protected readonly merchants = resource({ loader: () => this.api.getAllMerchants() });
  protected readonly isSending = signal(false);
  protected readonly problem = signal('');
  protected readonly labels = MERCHANT_STATUS;
  protected readonly errorMessage = errorMessage;

  protected async change(id: string, action: 'activate' | 'suspend'): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.problem.set('');
    try {
      const updated = await this.api.changeMerchantStatus(id, action);
      this.merchants.update((list) => list?.map((item) => (item.id === id ? updated : item)));
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
