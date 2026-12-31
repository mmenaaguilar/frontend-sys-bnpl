import { Component, inject, input, output, signal } from '@angular/core';
import type { ManagedMerchant, MerchantCredentials } from '@core/models/merchant.model';
import { MessagesService } from '@core/services/messages.service';
import { createSender } from '@core/utils/sender';
import { NewCredentialsComponent } from '@shared/components-bnpl/new-credentials/new-credentials.component';
import { ConfirmGenericComponent } from '@shared/components-generic/confirm-generic/confirm-generic.component';
import { MessageGenericComponent } from '@shared/components-generic/message-generic/message-generic.component';
import { IntegrationGuideComponent } from '../integration-guide/integration-guide.component';
import { MerchantDetailService } from '../merchant-detail.service';

/** Lo que necesita quien conecta la tienda: claves, guía y aviso de prueba. */
@Component({
  selector: 'app-merchant-integration',
  imports: [
    ConfirmGenericComponent,
    MessageGenericComponent,
    IntegrationGuideComponent,
    NewCredentialsComponent,
  ],
  templateUrl: './merchant-integration.component.html',
  styleUrl: './merchant-integration.component.css',
})
export class MerchantIntegrationComponent {
  readonly merchant = input.required<ManagedMerchant>();
  /** Se creó otra clave, así que cambió la tienda. */
  readonly renewed = output();
  protected readonly messages = inject(MessagesService);
  private readonly service = inject(MerchantDetailService);
  private readonly sender = createSender();
  protected readonly isSending = this.sender.isSending;
  protected readonly credentials = signal<MerchantCredentials | undefined>(undefined);
  protected readonly renewing = signal<'key' | 'webhook-secret' | undefined>(undefined);

  protected renew(name: 'key' | 'webhook-secret'): Promise<void> {
    return this.sender.send(async () => {
      this.credentials.set(await this.service.renewCredential(this.merchant().id, name));
      this.renewing.set(undefined);
      this.renewed.emit();
    });
  }

  protected sendTest(): Promise<void> {
    return this.sender.send(async () => {
      const { delivered, status } = await this.service.sendTestNotice(this.merchant().id);
      if (delivered) this.messages.success('Tu tienda recibió el aviso de prueba.');
      else if (status) this.messages.error(`Tu tienda respondió con el código ${status}.`);
      else this.messages.error('Tu tienda no respondió. Revisa la dirección de avisos.');
    });
  }
}
