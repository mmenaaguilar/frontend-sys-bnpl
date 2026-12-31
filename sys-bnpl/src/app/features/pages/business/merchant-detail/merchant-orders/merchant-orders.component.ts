import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  resource,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import type { OrderSearch } from '@core/models/merchant.model';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { MessagesService } from '@core/services/messages.service';
import { isDay, peruDay } from '@core/utils/peru-day';
import { createSender } from '@core/utils/sender';
import { BadgeGenericComponent } from '@shared/components-generic/badge-generic/badge-generic.component';
import { DateGenericComponent } from '@shared/components-generic/date-generic/date-generic.component';
import { PAGE_SIZES } from '@shared/components-generic/pagination-generic/pagination-generic.variable';
import { TableCellDirective } from '@shared/components-generic/table-generic/table-cell.directive';
import { TableGenericComponent } from '@shared/components-generic/table-generic/table-generic.component';
import { MerchantDetailService } from '../merchant-detail.service';
import { NOTICE_STATUS, ORDER_STATUS } from '../merchant-detail.variable';
import { ACTIONS_COLUMN, ORDER_COLUMNS } from './merchant-orders.columns';
import { ALL_DAYS, canResend } from './merchant-orders.variable';

/** Pedidos de una tienda por páginas y por día, primero los de hoy. Lo elegido queda en la dirección. */
@Component({
  selector: 'app-merchant-orders',
  imports: [
    BadgeGenericComponent,
    DateGenericComponent,
    MoneyPipe,
    PeruDatePipe,
    TableCellDirective,
    TableGenericComponent,
  ],
  templateUrl: './merchant-orders.component.html',
  styleUrl: './merchant-orders.component.css',
})
export class MerchantOrdersComponent {
  readonly merchantId = input.required<string>();
  readonly refreshed = output();
  private readonly messages = inject(MessagesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(MerchantDetailService);
  private readonly sender = createSender();
  private readonly query = toSignal(this.route.queryParamMap, { requireSync: true });
  protected readonly isSending = this.sender.isSending;
  protected readonly today = signal(peruDay(new Date()));
  protected readonly day = computed(() => {
    const day = this.query().get('day') ?? '';
    return day === ALL_DAYS || (isDay(day) && day <= this.today()) ? day : this.today();
  });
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
      day: this.day() === ALL_DAYS ? undefined : this.day(),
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
  protected readonly orders = computed(() => this.shown()?.orders ?? []);
  protected readonly columns = computed(() =>
    this.orders().some(canResend) ? [...ORDER_COLUMNS, ACTIONS_COLUMN] : ORDER_COLUMNS,
  );
  protected readonly empty = computed(() => {
    if (this.day() === ALL_DAYS) {
      return 'Aún no hay pedidos. Aparecerán aquí cuando un cliente elija sys-bnpl en tu tienda.';
    }
    return this.day() === this.today()
      ? 'Hoy todavía no hay pedidos. Para ver los anteriores, elige otro día.'
      : 'No hay pedidos de ese día.';
  });
  protected readonly allDays = ALL_DAYS;
  protected readonly canResend = canResend;
  protected readonly orderStatus = ORDER_STATUS;
  protected readonly noticeLabels = NOTICE_STATUS;

  protected choose(changes: { page?: number; size?: number; day?: string }): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        page: null,
        ...changes,
        ...('day' in changes && { day: changes.day === this.today() ? null : changes.day }),
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  protected refresh(): void {
    this.today.set(peruDay(new Date()));
    this.found.reload();
    this.refreshed.emit();
  }

  protected resend(noticeId: string): Promise<void> {
    return this.sender.send(async () => {
      await this.service.resendNotice(this.merchantId(), noticeId);
      this.messages.success('Lo estamos enviando. Actualiza los pedidos para ver si llegó.');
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
