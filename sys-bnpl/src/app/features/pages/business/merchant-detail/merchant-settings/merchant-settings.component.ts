import { Component, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import type {
  Company,
  ManagedMerchant,
  Merchant,
  MerchantSettings,
} from '@core/models/merchant.model';
import { BusinessService } from '@core/services/business.service';
import { MessagesService } from '@core/services/messages.service';
import { SessionService } from '@core/services/session.service';
import { createSender } from '@core/utils/sender';
import { CompanyFormComponent } from '@shared/components-bnpl/company-form/company-form.component';
import { MerchantFormComponent } from '@shared/components-bnpl/merchant-form/merchant-form.component';
import { ConfirmGenericComponent } from '@shared/components-generic/confirm-generic/confirm-generic.component';
import { MessageGenericComponent } from '@shared/components-generic/message-generic/message-generic.component';
import { MerchantDetailService } from '../merchant-detail.service';

/** Datos de la tienda y de su empresa, y cómo dejarla. */
@Component({
  selector: 'app-merchant-settings',
  imports: [
    CompanyFormComponent,
    ConfirmGenericComponent,
    MessageGenericComponent,
    MerchantFormComponent,
  ],
  templateUrl: './merchant-settings.component.html',
  styleUrl: './merchant-settings.component.css',
})
export class MerchantSettingsComponent {
  readonly merchant = input.required<ManagedMerchant>();
  readonly updated = output<Merchant>();
  protected readonly messages = inject(MessagesService);
  private readonly service = inject(MerchantDetailService);
  private readonly business = inject(BusinessService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly sender = createSender();
  protected readonly isSending = this.sender.isSending;
  protected readonly isClosing = signal(false);

  protected update(settings: MerchantSettings): Promise<void> {
    return this.sender.send(async () => {
      this.updated.emit(await this.service.updateMerchant(this.merchant().id, settings));
      this.messages.success('Cambios guardados.');
    });
  }

  protected updateCompany(company: Company): Promise<void> {
    return this.sender.send(async () => {
      this.updated.emit(await this.service.updateCompany(this.merchant().id, company));
      this.messages.success('Datos de la empresa guardados.');
    });
  }

  protected close(): Promise<void> {
    return this.sender.send(async () => {
      this.updated.emit(await this.service.closeMerchant(this.merchant().id));
    });
  }

  protected leave(): Promise<void> {
    return this.sender.send(async () => {
      const account = this.session.account();
      if (!account) return;
      await this.business.removeCollaborator(this.merchant().id, account.id);
      await this.session.refresh();
      await this.router.navigateByUrl(this.session.managesStores() ? '/business' : '/');
    });
  }
}
