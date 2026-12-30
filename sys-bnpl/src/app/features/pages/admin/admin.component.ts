import { Component, inject, resource, signal } from '@angular/core';
import { MerchantStatusPipe } from '@core/pipes/merchant-status.pipe';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { errorMessage } from '@core/utils/api-error';
import { FeedbackGenericComponent } from '@shared/components-generic/feedback-generic/feedback-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { AdminService } from './admin.service';

/** Resumen del negocio y aprobación de tiendas. */
@Component({
  selector: 'app-admin',
  imports: [
    FeedbackGenericComponent,
    StateGenericComponent,
    MerchantStatusPipe,
    MoneyPipe,
    PeruDatePipe,
  ],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent {
  private readonly service = inject(AdminService);
  protected readonly portfolio = resource({ loader: () => this.service.getPortfolio() });
  protected readonly merchants = resource({ loader: () => this.service.getAllMerchants() });
  protected readonly isSending = signal(false);
  protected readonly problem = signal('');

  protected async change(id: string, action: 'activate' | 'suspend'): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.problem.set('');
    try {
      const updated = await this.service.changeMerchantStatus(id, action);
      this.merchants.update((list) => list?.map((item) => (item.id === id ? updated : item)));
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
