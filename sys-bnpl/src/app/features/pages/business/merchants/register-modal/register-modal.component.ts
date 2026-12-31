import { Component, computed, inject, output, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MessagesService } from '@core/services/messages.service';
import { MessageGenericComponent } from '@shared/components-generic/message-generic/message-generic.component';
import { ModalGenericComponent } from '@shared/components-generic/modal-generic/modal-generic.component';
import { MerchantRegistrationComponent } from '../../merchant-registration/merchant-registration.component';
import { STEP_BUTTONS } from './register-modal.variable';

/** Registro de otra tienda sin salir de la lista. */
@Component({
  selector: 'app-register-modal',
  imports: [MerchantRegistrationComponent, MessageGenericComponent, ModalGenericComponent],
  templateUrl: './register-modal.component.html',
})
export class RegisterModalComponent {
  readonly registered = output();
  readonly closed = output();
  private readonly router = inject(Router);
  protected readonly messages = inject(MessagesService);
  private readonly content = viewChild.required(MerchantRegistrationComponent);
  protected readonly step = computed(() => this.content().step());
  protected readonly buttons = computed(() => STEP_BUTTONS[this.step()]);

  /** Lleva a la tienda recién creada. Los pasos con formulario los envía el modal. */
  protected openStore(): void {
    void this.router.navigate(['/business', this.content().created()?.id], {
      queryParams: { tab: 'integration' },
    });
  }

  protected cancel(): void {
    if (this.step() === 'store') this.content().choose();
    else this.dismiss();
  }

  /** Mientras se registra no se cierra: las claves se ven una sola vez. */
  protected dismiss(): void {
    if (!this.content().isSending()) this.closed.emit();
  }
}
