import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BusinessService } from '@core/services/business.service';
import { MerchantStatusComponent } from '@shared/components-bnpl/merchant-status/merchant-status.component';
import { AvatarGenericComponent } from '@shared/components-generic/avatar-generic/avatar-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';

/** Tiendas de quien inició sesión. */
@Component({
  selector: 'app-merchants',
  imports: [AvatarGenericComponent, MerchantStatusComponent, RouterLink, StateGenericComponent],
  templateUrl: './merchants.component.html',
  styleUrl: './merchants.component.css',
})
export class MerchantsComponent {
  private readonly business = inject(BusinessService);
  protected readonly merchants = resource({ loader: () => this.business.getMerchants() });
}
