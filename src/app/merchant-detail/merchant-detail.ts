import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CompanyForm } from '../business/company-form';
import { MerchantForm } from '../business/merchant-form';
import { MERCHANT_STATUS } from '../business/merchant-status';
import { NewCredentials } from '../business/new-credentials';
import { errorMessage } from '../core/api/api-error';
import type {
  Company,
  Merchant,
  MerchantCredentials,
  MerchantSettings,
} from '../core/api/api.models';
import { BnplApi } from '../core/api/bnpl-api';
import { MoneyPipe } from '../core/format/money.pipe';
import { PeruDatePipe } from '../core/format/peru-date.pipe';
import { Session } from '../core/session/session';
import { MerchantTeam } from './merchant-team';
import { IntegrationGuide } from './integration-guide';

/** Ventas, avisos y ajustes de una tienda. El dueño ve además claves, empresa y colaboradores. */
@Component({
  selector: 'app-merchant-detail',
  imports: [
    CompanyForm,
    IntegrationGuide,
    MerchantForm,
    MerchantTeam,
    MoneyPipe,
    NewCredentials,
    PeruDatePipe,
    RouterLink,
  ],
  templateUrl: './merchant-detail.html',
  styleUrl: './merchant-detail.css',
})
export class MerchantDetail {
  readonly id = input.required<string>();
  private readonly api = inject(BnplApi);
  private readonly router = inject(Router);
  private readonly session = inject(Session);
  protected readonly merchants = resource({ loader: () => this.api.getMerchants() });
  protected readonly merchant = computed(() =>
    this.merchants.hasValue()
      ? this.merchants.value().find(({ id }) => id === this.id())
      : undefined,
  );
  protected readonly activity = resource({
    params: () => this.merchant()?.id,
    loader: ({ params }) => this.api.getMerchantActivity(params),
  });
  protected readonly isSending = signal(false);
  protected readonly notice = signal('');
  protected readonly problem = signal('');
  protected readonly credentials = signal<MerchantCredentials | undefined>(undefined);
  protected readonly renewing = signal<'key' | 'webhook-secret' | undefined>(undefined);
  protected readonly isClosing = signal(false);
  protected readonly labels = MERCHANT_STATUS;
  protected readonly orderLabels = {
    pending: 'El cliente aún no paga.',
    approved: 'Pagado: ya puedes entregarlo.',
    cancelled: 'Anulado.',
    returned: 'Devuelto.',
  };
  protected readonly noticeLabels = {
    delivered: 'Aviso entregado.',
    waiting: 'Aviso en camino: lo reintentamos solos.',
    failed: 'El aviso no llegó y ya no lo reintentamos.',
  };
  protected readonly errorMessage = errorMessage;

  protected reload(): void {
    this.merchants.reload();
    this.activity.reload();
  }

  protected update(settings: MerchantSettings): Promise<void> {
    return this.send(async () => {
      this.replace(await this.api.updateMerchant(this.id(), settings));
      this.notice.set('Cambios guardados.');
    });
  }

  protected updateCompany(company: Company): Promise<void> {
    return this.send(async () => {
      this.replace(await this.api.updateCompany(this.id(), company));
      this.notice.set('Datos de la empresa guardados.');
    });
  }

  protected close(): Promise<void> {
    return this.send(async () => {
      this.replace(await this.api.closeMerchant(this.id()));
      this.isClosing.set(false);
    });
  }

  protected renew(name: 'key' | 'webhook-secret'): Promise<void> {
    return this.send(async () => {
      this.credentials.set(await this.api.renewCredential(this.id(), name));
      this.renewing.set(undefined);
      this.merchants.reload();
    });
  }

  protected resend(noticeId: string): Promise<void> {
    return this.send(async () => {
      await this.api.resendNotice(this.id(), noticeId);
      this.notice.set('Lo estamos enviando. Actualiza la página para ver si llegó.');
    });
  }

  protected sendTest(): Promise<void> {
    return this.send(async () => {
      const { delivered, status } = await this.api.sendTestNotice(this.id());
      if (delivered) this.notice.set('Tu tienda recibió el aviso de prueba.');
      else if (status) this.problem.set(`Tu tienda respondió con el código ${status}.`);
      else this.problem.set('Tu tienda no respondió. Revisa la dirección de avisos.');
    });
  }

  protected leave(): Promise<void> {
    return this.send(async () => {
      const account = this.session.account();
      if (!account) return;
      await this.api.removeCollaborator(this.id(), account.id);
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
