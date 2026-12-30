import { Component, inject, resource, signal } from '@angular/core';
import { MerchantStatusPipe } from '@core/pipes/merchant-status.pipe';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { MessagesService } from '@core/services/messages.service';
import { errorMessage } from '@core/utils/api-error';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { AdminService } from './admin.service';

/** Resumen del negocio y aprobación de tiendas. */
@Component({
  selector: 'app-admin',
  imports: [StateGenericComponent, MerchantStatusPipe, MoneyPipe, PeruDatePipe],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent {
  private readonly messages = inject(MessagesService);
  private readonly service = inject(AdminService);
  protected readonly portfolio = resource({ loader: () => this.service.getPortfolio() });
  protected readonly merchants = resource({ loader: () => this.service.getAllMerchants() });
  protected readonly isSending = signal(false);

  protected async change(id: string, action: 'activate' | 'suspend'): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.messages.clear();
    try {
      const updated = await this.service.changeMerchantStatus(id, action);
      this.merchants.update((list) => list?.map((item) => (item.id === id ? updated : item)));
    } catch (error) {
      this.messages.error(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
