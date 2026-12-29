import { Component, inject, input, resource, signal } from '@angular/core';
import { errorMessage } from '../core/api/api-error';
import { BnplApi } from '../core/api/bnpl-api';
import { MoneyPipe } from '../core/format/money.pipe';
import { ExternalNavigation } from '../core/navigation/external-navigation';

/** Hace de página de una pasarela externa. No es parte de sys-bnpl. */
@Component({
  selector: 'app-simulated-gateway',
  imports: [MoneyPipe],
  templateUrl: './simulated-gateway.html',
  styleUrl: './simulated-gateway.css',
})
export class SimulatedGateway {
  readonly code = input.required<string>();

  protected readonly charge = resource({
    params: () => this.code(),
    loader: ({ params }) => this.api.getSimulatedCharge(params),
  });
  protected readonly notices = [
    { count: 1, label: 'Llega una vez' },
    { count: 3, label: 'Llega repetido 3 veces' },
    { count: 0, label: 'Se pierde (se resuelve solo en unos 10 minutos)' },
  ];
  protected readonly noticeCount = signal(1);
  protected readonly isSending = signal(false);
  protected readonly problem = signal('');
  protected readonly errorMessage = errorMessage;

  private readonly api = inject(BnplApi);
  private readonly navigation = inject(ExternalNavigation);

  protected async resolve(result: 'approved' | 'rejected'): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.problem.set('');
    try {
      const { returnUrl } = await this.api.resolveSimulatedCharge(
        this.code(),
        result,
        this.noticeCount(),
      );
      this.navigation.go(returnUrl);
    } catch (error) {
      this.problem.set(errorMessage(error));
      this.isSending.set(false);
    }
  }
}
