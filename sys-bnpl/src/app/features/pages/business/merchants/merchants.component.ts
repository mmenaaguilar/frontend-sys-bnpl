import { Component, inject, input, linkedSignal, resource } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BusinessService } from '@core/services/business.service';
import { MerchantStatusComponent } from '@shared/components-bnpl/merchant-status/merchant-status.component';
import { AvatarGenericComponent } from '@shared/components-generic/avatar-generic/avatar-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { RegisterModalComponent } from './register-modal/register-modal.component';

/** Tiendas de quien inició sesión. */
@Component({
  selector: 'app-merchants',
  imports: [
    AvatarGenericComponent,
    MerchantStatusComponent,
    RegisterModalComponent,
    RouterLink,
    StateGenericComponent,
  ],
  templateUrl: './merchants.component.html',
  styleUrl: './merchants.component.css',
})
export class MerchantsComponent {
  /** Viene en la dirección cuando un dueño abre el enlace de registro. */
  readonly register = input<string>();
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly business = inject(BusinessService);
  protected readonly merchants = resource({ loader: () => this.business.getMerchants() });
  protected readonly isRegistering = linkedSignal(() => this.register() !== undefined);

  protected closeRegister(): void {
    this.isRegistering.set(false);
    if (this.register() === undefined) return;
    void this.router.navigate([], { relativeTo: this.route, replaceUrl: true, scroll: 'manual' });
  }
}
