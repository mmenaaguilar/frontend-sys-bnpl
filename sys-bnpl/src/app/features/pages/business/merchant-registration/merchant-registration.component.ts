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
import { MerchantRegistrationService } from './merchant-registration.service';
import { REGISTRATION_FORMS } from './merchant-registration.variable';

/** Pasos para registrar una tienda: empresa, tienda y claves. */
@Component({
  selector: 'app-merchant-registration',
  imports: [
    NoticeGenericComponent,
    StateGenericComponent,
    CompanyFormComponent,
    MerchantFormComponent,
    NewCredentialsComponent,
    RouterLink,
  ],
  templateUrl: './merchant-registration.component.html',
  styleUrl: './merchant-registration.component.css',
  host: { '(input)': 'isDirty.set(true)' },
})
export class MerchantRegistrationComponent {
  /** Falso cuando los botones los pone un modal. */
  readonly hasActions = input(true);
  /** La tienda ya existe y se ven sus claves. */
  readonly registered = output();
  /** Ya escribió algo. */
  readonly isDirty = signal(false);
  readonly isSending = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly messages = inject(MessagesService);
  private readonly service = inject(MerchantRegistrationService);
  private readonly business = inject(BusinessService);
  private readonly session = inject(SessionService);
  /** Sus otras tiendas sirven para no volver a pedir la empresa. */
  protected readonly previous = resource({
    loader: async () =>
      this.session.managesStores() ? this.business.getMerchants().catch(() => []) : [],
  });
  protected readonly known = computed(
    () =>
      this.previous.value()?.find(({ access, company }) => access === 'owner' && company)?.company,
  );
  protected readonly forms = REGISTRATION_FORMS;
  protected readonly company = signal<Company | undefined>(undefined);
  readonly created = signal<(MerchantCredentials & { id: string }) | undefined>(undefined);

  readonly step = computed(() => (this.created() ? 'keys' : this.company() ? 'store' : 'company'));

  /** Pasa a la tienda, o vuelve a la empresa si no la recibe. */
  choose(company?: Company): void {
    this.company.set(company);
    this.focusStep();
  }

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
      this.registered.emit();
      this.focusStep();
      await this.session.refresh();
    } catch (error) {
      this.messages.error(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }

  /** Lleva el foco al paso nuevo, para seguir con el teclado o un lector de pantalla. */
  private focusStep(): void {
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector<HTMLElement>('section[tabindex]:not([hidden])')
          ?.focus(),
      { injector: this.injector },
    );
  }
}
