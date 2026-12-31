import { Component, computed, inject, linkedSignal, resource, signal } from '@angular/core';
import type { Merchant } from '@core/models/merchant.model';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { MessagesService } from '@core/services/messages.service';
import { plainText } from '@core/utils/plain-text';
import { createSender } from '@core/utils/sender';
import { MerchantStatusComponent } from '@shared/components-bnpl/merchant-status/merchant-status.component';
import { AvatarGenericComponent } from '@shared/components-generic/avatar-generic/avatar-generic.component';
import { BadgeGenericComponent } from '@shared/components-generic/badge-generic/badge-generic.component';
import { ConfirmGenericComponent } from '@shared/components-generic/confirm-generic/confirm-generic.component';
import { IconButtonGenericComponent } from '@shared/components-generic/icon-button-generic/icon-button-generic.component';
import { MessageGenericComponent } from '@shared/components-generic/message-generic/message-generic.component';
import { PAGE_SIZES } from '@shared/components-generic/pagination-generic/pagination-generic.variable';
import { SelectGenericComponent } from '@shared/components-generic/select-generic/select-generic.component';
import { TableCellDirective } from '@shared/components-generic/table-generic/table-cell.directive';
import { TableGenericComponent } from '@shared/components-generic/table-generic/table-generic.component';
import { AdminService } from '../admin.service';
import { MERCHANT_COLUMNS } from './admin-merchants.columns';
import { FILTERS, STATUS_ORDER } from './admin-merchants.variable';
import { MerchantDataModalComponent } from './merchant-data-modal/merchant-data-modal.component';

/** Todas las tiendas: buscarlas, ver sus datos, aprobarlas y suspenderlas. */
@Component({
  selector: 'app-admin-merchants',
  imports: [
    AvatarGenericComponent,
    BadgeGenericComponent,
    ConfirmGenericComponent,
    IconButtonGenericComponent,
    MerchantDataModalComponent,
    MerchantStatusComponent,
    MessageGenericComponent,
    PeruDatePipe,
    SelectGenericComponent,
    TableCellDirective,
    TableGenericComponent,
  ],
  templateUrl: './admin-merchants.component.html',
  styleUrl: './admin-merchants.component.css',
})
export class AdminMerchantsComponent {
  protected readonly messages = inject(MessagesService);
  private readonly service = inject(AdminService);
  private readonly sender = createSender();
  protected readonly isSending = this.sender.isSending;
  protected readonly columns = MERCHANT_COLUMNS;
  protected readonly merchants = resource({ loader: () => this.service.getAllMerchants() });
  protected readonly filter = signal('all');
  /** Nombre o RUC que se busca. */
  protected readonly search = signal('');
  protected readonly size = signal(PAGE_SIZES[0]);
  /** Tienda que se está por suspender. */
  protected readonly suspending = signal<Merchant | undefined>(undefined);
  /** Tienda cuyos datos se ven. */
  protected readonly viewing = signal<Merchant | undefined>(undefined);
  private readonly list = computed(() => (this.merchants.hasValue() ? this.merchants.value() : []));
  /** Cuántas esperan una decisión, aunque la búsqueda no las muestre. */
  protected readonly waiting = computed(
    () => this.list().filter(({ status }) => status === 'pending').length,
  );
  private readonly found = computed(() => {
    const text = plainText(this.search());
    return this.list().filter(
      ({ name, company }) => plainText(name).includes(text) || company?.ruc.includes(text),
    );
  });
  protected readonly filters = computed(() =>
    FILTERS.map(({ value, label }) => ({
      value,
      label: `${label} (${this.withStatus(value).length})`,
    })),
  );
  /** Las que esperan aprobación van primero. */
  protected readonly chosen = computed(() =>
    this.withStatus(this.filter()).sort(
      (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
    ),
  );
  /** Al buscar, filtrar o cambiar la cantidad vuelve a la primera. */
  private readonly asked = linkedSignal({
    source: () => [this.filter(), this.search(), this.size()],
    computation: () => 1,
  });
  protected readonly page = computed(() =>
    Math.min(this.asked(), Math.max(1, Math.ceil(this.chosen().length / this.size()))),
  );
  protected readonly shown = computed(() => {
    const start = (this.page() - 1) * this.size();
    return this.chosen().slice(start, start + this.size());
  });
  protected readonly empty = computed(() => {
    if (this.search().trim()) return 'Ninguna tienda coincide con la búsqueda.';
    return this.filter() === 'all'
      ? 'Aún no hay tiendas registradas.'
      : 'No hay tiendas en este grupo.';
  });

  protected showWaiting(): void {
    this.search.set('');
    this.filter.set('pending');
  }

  protected goTo(page: number): void {
    this.asked.set(page);
  }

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
    return this.found().filter((merchant) => status === 'all' || merchant.status === status);
  }
}
