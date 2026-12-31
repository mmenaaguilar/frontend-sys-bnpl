import { Component, computed, inject, output, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MessagesService } from '@core/services/messages.service';
import { MessageGenericComponent } from '@shared/components-generic/message-generic/message-generic.component';
import { ModalGenericComponent } from '@shared/components-generic/modal-generic/modal-generic.component';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { MerchantRegistrationComponent } from '../../merchant-registration/merchant-registration.component';
import { STEP_BUTTONS } from './register-modal.variable';

/** Registro de otra tienda sin salir de la lista. */
@Component({
  selector: 'app-register-modal',
  imports: [
    MerchantRegistrationComponent,
    MessageGenericComponent,
    ModalGenericComponent,
    NoticeGenericComponent,
  ],
  templateUrl: './register-modal.component.html',
  styleUrl: './register-modal.component.css',
})
export class RegisterModalComponent {
  readonly registered = output();
  readonly closed = output();
  private readonly router = inject(Router);
  protected readonly messages = inject(MessagesService);
  private readonly content = viewChild.required(MerchantRegistrationComponent);
  protected readonly isLeaving = signal(false);
  protected readonly step = computed(() => (this.isLeaving() ? 'leaving' : this.content().step()));
  protected readonly buttons = computed(() => STEP_BUTTONS[this.step()]);

  /** En los pasos con formulario, el modal lo envía y no pasa por aquí. */
  protected accept(): void {
    const created = this.content().created();
    if (created) {
      void this.router.navigate(['/business', created.id], {
        queryParams: { tab: 'integration' },
      });
    } else this.closed.emit();
  }

  protected cancel(): void {
    switch (this.step()) {
      case 'leaving':
        return this.isLeaving.set(false);
      case 'store':
        return this.content().choose();
      case 'keys':
        return this.closed.emit();
      default:
        return this.dismiss();
    }
  }

  /** Si ya escribió algo, pregunta antes de cerrar. */
  protected dismiss(): void {
    if (this.content().isSending()) return;
    if (this.content().isDirty()) this.isLeaving.set(true);
    else this.closed.emit();
  }
}
