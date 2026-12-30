import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MerchantStatusPipe } from '@core/pipes/merchant-status.pipe';
import { BusinessService } from '@core/services/business.service';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';

/** Tiendas de quien inició sesión. */
@Component({
  selector: 'app-merchants',
  imports: [StateGenericComponent, MerchantStatusPipe, RouterLink],
  templateUrl: './merchants.component.html',
  styleUrl: './merchants.component.css',
})
export class MerchantsComponent {
  private readonly business = inject(BusinessService);
  protected readonly merchants = resource({ loader: () => this.business.getMerchants() });
}
