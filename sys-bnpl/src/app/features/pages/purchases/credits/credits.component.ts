import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PurchasesService } from '@core/services/purchases.service';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { CreditsService } from './credits.service';
import { CREDIT_STATUS } from './credits.variable';
import { ProfileSummaryComponent } from './profile-summary/profile-summary.component';

@Component({
  selector: 'app-credits',
  imports: [
    NoticeGenericComponent,
    StateGenericComponent,
    MoneyPipe,
    ProfileSummaryComponent,
    RouterLink,
  ],
  templateUrl: './credits.component.html',
  styleUrl: './credits.component.css',
})
export class CreditsComponent {
  private readonly service = inject(CreditsService);
  private readonly purchases = inject(PurchasesService);
  protected readonly credits = resource({ loader: () => this.purchases.getCredits() });
  protected readonly profile = resource({ loader: () => this.service.getCreditProfile() });
  protected readonly labels = CREDIT_STATUS;
}
