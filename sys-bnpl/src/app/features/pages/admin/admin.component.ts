import { Component, computed, inject, resource, signal } from '@angular/core';
import type { Merchant } from '@core/models/merchant.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { MessagesService } from '@core/services/messages.service';
import { createSender } from '@core/utils/sender';
import { MerchantStatusComponent } from '@shared/components-bnpl/merchant-status/merchant-status.component';
import { AvatarGenericComponent } from '@shared/components-generic/avatar-generic/avatar-generic.component';
import { ConfirmGenericComponent } from '@shared/components-generic/confirm-generic/confirm-generic.component';
import { MessageGenericComponent } from '@shared/components-generic/message-generic/message-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { TabsGenericComponent } from '@shared/components-generic/tabs-generic/tabs-generic.component';
import { AdminService } from './admin.service';
import { FILTERS, STATUS_ORDER } from './admin.variable';

/** Resumen del negocio y aprobación de tiendas. */
@Component({
  selector: 'app-admin',
  imports: [
    AvatarGenericComponent,
    ConfirmGenericComponent,
    MessageGenericComponent,
    MerchantStatusComponent,
    MoneyPipe,
    PeruDatePipe,
    StateGenericComponent,
    TabsGenericComponent,
  ],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent {
  protected readonly messages = inject(MessagesService);
  private readonly service = inject(AdminService);
  private readonly sender = createSender();
  protected readonly isSending = this.sender.isSending;
  protected readonly portfolio = resource({ loader: () => this.service.getPortfolio() });
  protected readonly merchants = resource({ loader: () => this.service.getAllMerchants() });
  protected readonly filter = signal('all');
  /** Tienda que se está por suspender. */
  protected readonly suspending = signal<Merchant | undefined>(undefined);
  private readonly list = computed(() => (this.merchants.hasValue() ? this.merchants.value() : []));
  protected readonly filters = computed(() =>
    FILTERS.map((item) => ({ ...item, count: this.withStatus(item.id).length })),
  );
  /** Las que esperan aprobación van primero. */
  protected readonly shown = computed(() =>
    this.withStatus(this.filter()).sort(
      (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
    ),
  );

  protected change(merchant: Merchant, action: 'activate' | 'suspend'): Promise<void> {
    return this.sender.send(async () => {
      const updated = await this.service.changeMerchantStatus(merchant.id, action);
      this.suspending.set(undefined);
      this.merchants.update((list) =>
        list?.map((item) => (item.id === updated.id ? updated : item)),
      );
      this.messages.success(
        action === 'activate'
          ? `${merchant.name} ya puede vender.`
          : `${merchant.name} dejó de vender.`,
      );
    });
  }

  private withStatus(status: string): Merchant[] {
    return this.list().filter((merchant) => status === 'all' || merchant.status === status);
  }
}
