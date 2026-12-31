import { Component, computed, inject, input, linkedSignal, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import type { OrderSearch } from '@core/models/merchant.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { MessagesService } from '@core/services/messages.service';
import { createSender } from '@core/utils/sender';
import { BadgeGenericComponent } from '@shared/components-generic/badge-generic/badge-generic.component';
import { PaginationGenericComponent } from '@shared/components-generic/pagination-generic/pagination-generic.component';
import { PAGE_SIZES } from '@shared/components-generic/pagination-generic/pagination-generic.variable';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { MerchantDetailService } from '../merchant-detail.service';
import { NOTICE_STATUS, ORDER_STATUS } from '../merchant-detail.variable';

/** Pedidos de una tienda por páginas y por día. Lo elegido queda en la dirección. */
@Component({
  selector: 'app-merchant-orders',
  imports: [
    BadgeGenericComponent,
    MoneyPipe,
    PaginationGenericComponent,
    PeruDatePipe,
    StateGenericComponent,
  ],
  templateUrl: './merchant-orders.component.html',
  styleUrl: './merchant-orders.component.css',
})
export class MerchantOrdersComponent {
  readonly merchantId = input.required<string>();
  private readonly messages = inject(MessagesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(MerchantDetailService);
  private readonly sender = createSender();
  private readonly query = toSignal(this.route.queryParamMap, { requireSync: true });
  protected readonly isSending = this.sender.isSending;
  protected readonly day = computed(() => this.query().get('day') ?? '');
  protected readonly size = computed(() => {
    const size = Number(this.query().get('size'));
    return PAGE_SIZES.includes(size) ? size : PAGE_SIZES[0];
  });
  private readonly page = computed(() => {
    const page = Number(this.query().get('page'));
    return Number.isInteger(page) && page > 0 ? page : 1;
  });
  protected readonly found = resource({
    params: () => ({
      id: this.merchantId(),
      page: this.page(),
      size: this.size(),
      day: this.day() || undefined,
    }),
    loader: ({ params: { id, ...search } }) => this.find(id, search),
  });
  /** Mientras llega otra página se sigue viendo la anterior. */
  protected readonly shown = linkedSignal<
    Awaited<ReturnType<typeof this.find>> | undefined,
    Awaited<ReturnType<typeof this.find>> | undefined
  >({
    source: () => (this.found.hasValue() ? this.found.value() : undefined),
    computation: (latest, previous) => latest ?? previous?.value,
  });
  protected readonly orderStatus = ORDER_STATUS;
  protected readonly noticeLabels = NOTICE_STATUS;

  protected choose(changes: { page?: number; size?: number; day?: string }): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        page: null,
        ...changes,
        ...('day' in changes && { day: changes.day || null }),
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  protected resend(noticeId: string): Promise<void> {
    return this.sender.send(async () => {
      await this.service.resendNotice(this.merchantId(), noticeId);
      this.messages.success('Lo estamos enviando. Actualiza la página para ver si llegó.');
    });
  }

  /** Si la página pedida ya no existe, trae la última. */
  private async find(id: string, search: OrderSearch) {
    const result = await this.service.getMerchantOrders(id, search);
    const last = Math.max(1, Math.ceil(result.total / search.size));
    if (search.page <= last) return { ...result, page: search.page, size: search.size };
    const latest = await this.service.getMerchantOrders(id, { ...search, page: last });
    return { ...latest, page: last, size: search.size };
  }
}
