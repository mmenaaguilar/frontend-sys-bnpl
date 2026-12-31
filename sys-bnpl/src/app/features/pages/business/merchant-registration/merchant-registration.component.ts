import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  resource,
  signal,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import type { MerchantCredentials } from '@core/models/merchant.model';
import { BusinessService } from '@core/services/business.service';
import { SessionService } from '@core/services/session.service';
import { createSender } from '@core/utils/sender';
import { NewCredentialsComponent } from '@shared/components-bnpl/new-credentials/new-credentials.component';
import { InputGenericComponent } from '@shared/components-generic/input-generic/input-generic.component';
import { NoticeGenericComponent } from '@shared/components-generic/notice-generic/notice-generic.component';
import { StateGenericComponent } from '@shared/components-generic/state-generic/state-generic.component';
import { createRegistrationForm } from './merchant-registration.form';
import { MerchantRegistrationService } from './merchant-registration.service';
import { REGISTRATION_FORM } from './merchant-registration.variable';

/** Crea una tienda con los datos de su empresa y su nombre, y muestra sus claves. */
@Component({
  selector: 'app-merchant-registration',
  imports: [
    InputGenericComponent,
    NewCredentialsComponent,
    NoticeGenericComponent,
    ReactiveFormsModule,
    RouterLink,
    StateGenericComponent,
  ],
  templateUrl: './merchant-registration.component.html',
  styleUrl: './merchant-registration.component.css',
})
export class MerchantRegistrationComponent {
  /** Falso cuando los botones los pone un modal. */
  readonly hasActions = input(true);
  /** La tienda ya existe y se ven sus claves. */
  readonly registered = output();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly service = inject(MerchantRegistrationService);
  private readonly business = inject(BusinessService);
  private readonly session = inject(SessionService);
  private readonly sender = createSender();
  readonly isSending = this.sender.isSending;
  protected readonly formId = REGISTRATION_FORM;
  protected readonly form = createRegistrationForm();
  /** Los datos de la empresa se copian de otra de sus tiendas, para no pedirlos otra vez. */
  protected readonly previous = resource({
    loader: async () => {
      if (!this.session.managesStores()) return;
      const list = await this.business.getMerchants().catch(() => []);
      const known = list.find(({ access, company }) => access === 'owner' && company);
      if (known?.company) this.form.patchValue(known.company);
    },
  });
  readonly created = signal<(MerchantCredentials & { id: string }) | undefined>(undefined);
  readonly step = computed(() => (this.created() ? 'keys' : 'form'));

  protected register(): Promise<void> | void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return this.focus('.ng-invalid[id]:not(form)');
    }
    const { name, ...company } = this.form.getRawValue();
    return this.sender.send(async () => {
      const { merchant, ...credentials } = await this.service.registerMerchant({
        name,
        company: { ...company, ruc: company.ruc.trim() },
      });
      this.created.set({ ...credentials, id: merchant.id });
      this.registered.emit();
      this.focus('section');
      await this.session.refresh();
    });
  }

  /** Lleva ahí el foco, para seguir con el teclado o un lector de pantalla. */
  private focus(selector: string): void {
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }
}
