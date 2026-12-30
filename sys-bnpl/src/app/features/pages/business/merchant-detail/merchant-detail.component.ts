import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type {
  Company,
  Merchant,
  MerchantCredentials,
  MerchantSettings,
} from '@core/models/merchant.model';
import { MerchantStatusPipe } from '@core/pipes/merchant-status.pipe';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { PeruDatePipe } from '@core/pipes/peru-date.pipe';
import { BusinessService } from '@core/services/business.service';
import { SessionService } from '@core/services/session.service';
import { errorMessage } from '@core/utils/api-error';
import { CompanyFormComponent } from '@shared/components-bnpl/company-form/company-form.component';
import { MerchantFormComponent } from '@shared/components-bnpl/merchant-form/merchant-form.component';
import { NewCredentialsComponent } from '@shared/components-bnpl/new-credentials/new-credentials.component';
import { ConfirmGenericComponent } from '@shared/components-generic/confirm-generic/confirm-generic.component';
import { FeedbackGenericComponent } from '@shared/components-generic/feedback-generic/feedback-generic.component';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { IntegrationGuideComponent } from './integration-guide/integration-guide.component';
import { MerchantDetailService } from './merchant-detail.service';
import { NOTICE_STATUS, ORDER_STATUS } from './merchant-detail.variable';
import { MerchantTeamComponent } from './merchant-team/merchant-team.component';

/** Ventas, avisos y ajustes de una tienda. El dueño ve además claves, empresa y colaboradores. */
@Component({
  selector: 'app-merchant-detail',
  imports: [
    NoticeGenericComponent,
    FeedbackGenericComponent,
    StateGenericComponent,
    ConfirmGenericComponent,
    MerchantStatusPipe,
    CompanyFormComponent,
    IntegrationGuideComponent,
    MerchantFormComponent,
    MerchantTeamComponent,
    MoneyPipe,
    NewCredentialsComponent,
    PeruDatePipe,
    RouterLink,
  ],
  templateUrl: './merchant-detail.component.html',
  styleUrl: './merchant-detail.component.css',
})
export class MerchantDetailComponent {
  readonly id = input.required<string>();
  private readonly service = inject(MerchantDetailService);
  private readonly business = inject(BusinessService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  protected readonly merchants = resource({ loader: () => this.business.getMerchants() });
  protected readonly merchant = computed(() =>
    this.merchants.hasValue()
      ? this.merchants.value().find(({ id }) => id === this.id())
      : undefined,
  );
  protected readonly activity = resource({
    params: () => this.merchant()?.id,
    loader: ({ params }) => this.service.getMerchantActivity(params),
  });
  protected readonly isSending = signal(false);
  protected readonly notice = signal('');
  protected readonly problem = signal('');
  protected readonly credentials = signal<MerchantCredentials | undefined>(undefined);
  protected readonly renewing = signal<'key' | 'webhook-secret' | undefined>(undefined);
  protected readonly isClosing = signal(false);
  protected readonly orderLabels = ORDER_STATUS;
  protected readonly noticeLabels = NOTICE_STATUS;

  protected reload(): void {
    this.merchants.reload();
    this.activity.reload();
  }

  protected update(settings: MerchantSettings): Promise<void> {
    return this.send(async () => {
      this.replace(await this.service.updateMerchant(this.id(), settings));
      this.notice.set('Cambios guardados.');
    });
  }

  protected updateCompany(company: Company): Promise<void> {
    return this.send(async () => {
      this.replace(await this.service.updateCompany(this.id(), company));
      this.notice.set('Datos de la empresa guardados.');
    });
  }

  protected close(): Promise<void> {
    return this.send(async () => {
      this.replace(await this.service.closeMerchant(this.id()));
      this.isClosing.set(false);
    });
  }

  protected renew(name: 'key' | 'webhook-secret'): Promise<void> {
    return this.send(async () => {
      this.credentials.set(await this.service.renewCredential(this.id(), name));
      this.renewing.set(undefined);
      this.merchants.reload();
    });
  }

  protected resend(noticeId: string): Promise<void> {
    return this.send(async () => {
      await this.service.resendNotice(this.id(), noticeId);
      this.notice.set('Lo estamos enviando. Actualiza la página para ver si llegó.');
    });
  }

  protected sendTest(): Promise<void> {
    return this.send(async () => {
      const { delivered, status } = await this.service.sendTestNotice(this.id());
      if (delivered) this.notice.set('Tu tienda recibió el aviso de prueba.');
      else if (status) this.problem.set(`Tu tienda respondió con el código ${status}.`);
      else this.problem.set('Tu tienda no respondió. Revisa la dirección de avisos.');
    });
  }

  protected leave(): Promise<void> {
    return this.send(async () => {
      const account = this.session.account();
      if (!account) return;
      await this.business.removeCollaborator(this.id(), account.id);
      await this.session.refresh();
      await this.router.navigateByUrl(this.session.managesStores() ? '/business' : '/');
    });
  }

  private replace(updated: Merchant): void {
    this.merchants.update((list) =>
      list?.map((merchant) =>
        merchant.id === updated.id ? { ...merchant, ...updated } : merchant,
      ),
    );
  }

  private async send(action: () => Promise<void>): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.notice.set('');
    this.problem.set('');
    this.credentials.set(undefined);
    try {
      await action();
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
