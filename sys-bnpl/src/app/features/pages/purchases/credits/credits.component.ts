import { Component, computed, inject, input, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PurchasesService } from '@core/services/purchases.service';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { PaginationGenericComponent } from '@shared/components-generic/pagination-generic/pagination-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { CreditsService } from './credits.service';
import { CREDIT_STATUS, CREDITS_PER_PAGE } from './credits.variable';
import { ProfileSummaryComponent } from './profile-summary/profile-summary.component';

@Component({
  selector: 'app-credits',
  imports: [
    NoticeGenericComponent,
    PaginationGenericComponent,
    StateGenericComponent,
    MoneyPipe,
    ProfileSummaryComponent,
    RouterLink,
  ],
  templateUrl: './credits.component.html',
  styleUrl: './credits.component.css',
})
export class CreditsComponent {
  /** Página de compras, tomada de la dirección. */
  readonly page = input(1, {
    transform: (value: unknown) => Math.max(1, Math.trunc(Number(value)) || 1),
  });
  private readonly router = inject(Router);
  private readonly service = inject(CreditsService);
  private readonly purchases = inject(PurchasesService);
  protected readonly credits = resource({ loader: () => this.purchases.getCredits() });
  protected readonly profile = resource({ loader: () => this.service.getCreditProfile() });
  protected readonly labels = CREDIT_STATUS;
  protected readonly size = CREDITS_PER_PAGE;
  /** Todas, de la más reciente a la más antigua. */
  private readonly all = computed(() =>
    this.credits.hasValue() ? [...this.credits.value()].reverse() : [],
  );
  /** No pasa de la última, aunque la dirección pida más. */
  protected readonly current = computed(() =>
    Math.min(this.page(), Math.max(1, Math.ceil(this.all().length / this.size))),
  );
  protected readonly shown = computed(() =>
    this.all().slice((this.current() - 1) * this.size, this.current() * this.size),
  );

  /** Cambia la dirección, para que «Atrás» vuelva a la misma página. */
  protected async goTo(page: number): Promise<void> {
    await this.router.navigate(['/credits'], { queryParams: { page }, fragment: 'purchases' });
  }
}
