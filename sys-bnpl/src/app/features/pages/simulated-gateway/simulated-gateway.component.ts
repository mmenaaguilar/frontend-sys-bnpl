import { Component, inject, input, resource, signal } from '@angular/core';
import { MoneyPipe } from '@core/pipes/money.pipe';
import { ExternalNavigationService } from '@core/services/external-navigation.service';
import { MessagesService } from '@core/services/messages.service';
import { errorMessage } from '@core/utils/api-error';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { SimulatedGatewayService } from './simulated-gateway.service';
import { NOTICES } from './simulated-gateway.variable';

/** Hace de página de una pasarela externa. No es parte de sys-bnpl. */
@Component({
  selector: 'app-simulated-gateway',
  imports: [StateGenericComponent, MoneyPipe],
  templateUrl: './simulated-gateway.component.html',
  styleUrl: './simulated-gateway.component.css',
})
export class SimulatedGatewayComponent {
  readonly code = input.required<string>();

  protected readonly charge = resource({
    params: () => this.code(),
    loader: ({ params }) => this.service.getSimulatedCharge(params),
  });
  protected readonly notices = NOTICES;
  protected readonly noticeCount = signal(1);
  protected readonly isSending = signal(false);
  protected readonly errorMessage = errorMessage;

  private readonly messages = inject(MessagesService);
  private readonly service = inject(SimulatedGatewayService);
  private readonly navigation = inject(ExternalNavigationService);

  protected async resolve(result: 'approved' | 'rejected'): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.messages.clear();
    try {
      const { returnUrl } = await this.service.resolveSimulatedCharge(
        this.code(),
        result,
        this.noticeCount(),
      );
      this.navigation.go(returnUrl);
    } catch (error) {
      this.messages.error(errorMessage(error));
      this.isSending.set(false);
    }
  }
}
