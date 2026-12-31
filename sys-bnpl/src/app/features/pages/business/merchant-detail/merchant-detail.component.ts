import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, resource } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import type { Merchant } from '@core/models/merchant.model';
import { BusinessService } from '@core/services/business.service';
import { MerchantStatusComponent } from '@shared/components-bnpl/merchant-status/merchant-status.component';
import { AvatarGenericComponent } from '@shared/components-generic/avatar-generic/avatar-generic.component';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { TabsGenericComponent } from '@shared/components-generic/tabs-generic/tabs-generic.component';
import { tabsFor } from './merchant-detail.variable';
import { MerchantIntegrationComponent } from './merchant-integration/merchant-integration.component';
import { MerchantSalesComponent } from './merchant-sales/merchant-sales.component';
import { MerchantSettingsComponent } from './merchant-settings/merchant-settings.component';
import { MerchantTeamComponent } from './merchant-team/merchant-team.component';

/** Una tienda, repartida en ventas, integración, equipo y ajustes. */
@Component({
  selector: 'app-merchant-detail',
  imports: [
    AvatarGenericComponent,
    MerchantIntegrationComponent,
    MerchantSalesComponent,
    MerchantSettingsComponent,
    MerchantStatusComponent,
    MerchantTeamComponent,
    NgTemplateOutlet,
    NoticeGenericComponent,
    RouterLink,
    StateGenericComponent,
    TabsGenericComponent,
  ],
  templateUrl: './merchant-detail.component.html',
  styleUrl: './merchant-detail.component.css',
})
export class MerchantDetailComponent {
  readonly id = input.required<string>();
  /** Parte que se ve. Va en la dirección, para volver a ella al recargar. */
  readonly tab = input<string>();
  private readonly business = inject(BusinessService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly merchants = resource({ loader: () => this.business.getMerchants() });
  protected readonly merchant = computed(() =>
    this.merchants.hasValue()
      ? this.merchants.value().find(({ id }) => id === this.id())
      : undefined,
  );
  protected readonly tabs = computed(() => {
    const merchant = this.merchant();
    return merchant ? tabsFor(merchant) : [];
  });
  private readonly chosen = linkedSignal(() => this.tab());
  protected readonly selected = computed(
    () => this.tabs().find(({ id }) => id === this.chosen())?.id ?? 'sales',
  );

  protected choose(tab: string): void {
    this.chosen.set(tab);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab },
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  protected replace(updated: Merchant): void {
    this.merchants.update((list) =>
      list?.map((merchant) =>
        merchant.id === updated.id ? { ...merchant, ...updated } : merchant,
      ),
    );
  }
}
