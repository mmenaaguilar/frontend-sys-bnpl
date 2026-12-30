import { Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Company, MerchantCredentials, MerchantSettings } from '@core/models/merchant.model';
import { BusinessService } from '@core/services/business.service';
import { MessagesService } from '@core/services/messages.service';
import { SessionService } from '@core/services/session.service';
import { errorMessage } from '@core/utils/api-error';
import { CompanyFormComponent } from '@shared/components-bnpl/company-form/company-form.component';
import { MerchantFormComponent } from '@shared/components-bnpl/merchant-form/merchant-form.component';
import { NewCredentialsComponent } from '@shared/components-bnpl/new-credentials/new-credentials.component';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { RegisterMerchantService } from './register-merchant.service';

/** Registro de una tienda. Con la primera, un cliente pasa a ser dueño. */
@Component({
  selector: 'app-register-merchant',
  imports: [
    NoticeGenericComponent,
    StateGenericComponent,
    CompanyFormComponent,
    MerchantFormComponent,
    NewCredentialsComponent,
    RouterLink,
  ],
  templateUrl: './register-merchant.component.html',
  styleUrl: './register-merchant.component.css',
})
export class RegisterMerchantComponent {
  private readonly messages = inject(MessagesService);
  private readonly service = inject(RegisterMerchantService);
  private readonly business = inject(BusinessService);
  private readonly session = inject(SessionService);
  protected readonly isFirst = !this.session.managesStores();
  /** Sus otras tiendas sirven para no volver a pedir la empresa. */
  protected readonly previous = resource({
    loader: async () => (this.isFirst ? [] : this.business.getMerchants().catch(() => [])),
  });
  protected readonly known = computed(
    () =>
      this.previous.value()?.find(({ access, company }) => access === 'owner' && company)?.company,
  );
  protected readonly company = signal<Company | undefined>(undefined);
  protected readonly created = signal<(MerchantCredentials & { id: string }) | undefined>(
    undefined,
  );
  protected readonly isSending = signal(false);

  protected async register(settings: MerchantSettings): Promise<void> {
    const company = this.company();
    if (this.isSending() || !company) return;
    this.isSending.set(true);
    this.messages.clear();
    try {
      const { merchant, ...credentials } = await this.service.registerMerchant({
        ...settings,
        company,
      });
      this.created.set({ ...credentials, id: merchant.id });
      await this.session.refresh();
    } catch (error) {
      this.messages.error(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
