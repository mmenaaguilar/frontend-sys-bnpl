import { Component, inject, input, resource } from '@angular/core';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { MessagesService } from '@core/services/messages.service';
import { createSender } from '@core/utils/sender';
import { BadgeGenericComponent } from '@shared/components-generic/badge-generic/badge-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { MerchantDetailService } from '../merchant-detail.service';
import { NOTICE_STATUS, ORDER_STATUS } from '../merchant-detail.variable';

/** Cuánto recibió la tienda y sus últimos pedidos. */
@Component({
  selector: 'app-merchant-sales',
  imports: [BadgeGenericComponent, MoneyPipe, PeruDatePipe, StateGenericComponent],
  templateUrl: './merchant-sales.component.html',
  styleUrl: './merchant-sales.component.css',
})
export class MerchantSalesComponent {
  readonly merchantId = input.required<string>();
  private readonly messages = inject(MessagesService);
  private readonly service = inject(MerchantDetailService);
  private readonly sender = createSender();
  protected readonly isSending = this.sender.isSending;
  protected readonly activity = resource({
    params: () => this.merchantId(),
    loader: ({ params }) => this.service.getMerchantActivity(params),
  });
  protected readonly orderStatus = ORDER_STATUS;
  protected readonly noticeLabels = NOTICE_STATUS;

  protected resend(noticeId: string): Promise<void> {
    return this.sender.send(async () => {
      await this.service.resendNotice(this.merchantId(), noticeId);
      this.messages.success('Lo estamos enviando. Actualiza la página para ver si llegó.');
    });
  }
}
