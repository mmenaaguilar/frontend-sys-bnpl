import { Component, inject, input, resource } from '@angular/core';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { MerchantDetailService } from '../merchant-detail.service';
import { MerchantOrdersComponent } from '../merchant-orders/merchant-orders.component';

/** Cuánto recibió la tienda y sus últimos pedidos. */
@Component({
  selector: 'app-merchant-sales',
  imports: [MerchantOrdersComponent, MoneyPipe, StateGenericComponent],
  templateUrl: './merchant-sales.component.html',
  styleUrl: './merchant-sales.component.css',
})
export class MerchantSalesComponent {
  readonly merchantId = input.required<string>();
  private readonly service = inject(MerchantDetailService);
  protected readonly activity = resource({
    params: () => this.merchantId(),
    loader: ({ params }) => this.service.getMerchantActivity(params),
  });
}
