import { Component, computed, inject, input, linkedSignal, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { PaginationGenericComponent } from '@shared/components-generic/pagination-generic/pagination-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { CreditsService } from './credits.service';
import { CREDIT_STATUS, CREDITS_PER_PAGE } from './credits.variable';
import { ProfileSummaryComponent } from './profile-summary/profile-summary.component';
import { VISIBLE_MOVEMENTS } from './profile-summary/profile-summary.variable';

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
  protected readonly credits = resource({
    params: () => this.page(),
    loader: ({ params }) => this.find(params),
  });
  protected readonly profile = resource({ loader: () => this.service.getCreditProfile() });
  /** Nombres de las compras que salen en los últimos movimientos. */
  protected readonly names = resource({
    params: () => {
      const movements = this.profile.hasValue() ? this.profile.value().movements : [];
      const ids = movements.slice(0, VISIBLE_MOVEMENTS).map(({ purchaseId }) => purchaseId);
      return ids.length > 0 ? [...new Set(ids)] : undefined;
    },
    loader: ({ params }) => this.service.getCreditNames(params),
  });
  protected readonly labels = CREDIT_STATUS;
  protected readonly size = CREDITS_PER_PAGE;
  /** Mientras llega otra página se sigue viendo la anterior. */
  protected readonly shown = linkedSignal<
    Awaited<ReturnType<typeof this.find>> | undefined,
    Awaited<ReturnType<typeof this.find>> | undefined
  >({
    source: () => (this.credits.hasValue() ? this.credits.value() : undefined),
    computation: (latest, previous) => latest ?? previous?.value,
  });

  /** Cambia la dirección, para que «Atrás» vuelva a la misma página. */
  protected async goTo(page: number): Promise<void> {
    await this.router.navigate(['/credits'], { queryParams: { page }, fragment: 'purchases' });
  }

  /** Si la página pedida ya no existe, trae la última. */
  private async find(page: number) {
    const result = await this.service.getCreditPage(page);
    const last = Math.max(1, Math.ceil(result.total / this.size));
    if (page <= last) return { ...result, page };
    return { ...(await this.service.getCreditPage(last)), page: last };
  }
}
