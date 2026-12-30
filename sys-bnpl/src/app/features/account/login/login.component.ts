import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  type OnInit,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SessionService } from '@core/services/session.service';
import { errorMessage } from '@core/utils/api-error';
import { environment } from '@environments/environment';
import { FeedbackGenericComponent } from '@shared/components-generic/feedback-generic/feedback-generic.component';
import { FormGenericComponent } from '@shared/components-generic/form-generic/form-generic.component';
import { CODE_FIELDS, emailFields, passwordFields, PROFILE_FIELDS } from './login.form';
import { LoginService } from './login.service';
import { GOOGLE_PROBLEMS, LOGIN_ENDPOINTS } from './login.variable';

type Step = 'loading' | 'email' | 'code' | 'password' | 'profile';

/** Entrada con contraseña, con Google o con un código al correo. La primera vez también pide los datos. */
@Component({
  selector: 'app-login',
  imports: [FeedbackGenericComponent, FormGenericComponent, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  host: { class: 'landing' },
})
export class LoginComponent implements OnInit {
  /** Página de esta aplicación a la que se quería entrar. */
  readonly returnTo = input<string>();
  /** Forma de entrar que se muestra primero. Con `code`, la que crea cuentas. */
  readonly method = input<string>();
  /** Problema con el que se volvió de Google. */
  readonly google = input<string>();
  protected readonly hasGoogle = signal(false);
  protected readonly googleUrl = computed(
    () => environment.apiUrl + LOGIN_ENDPOINTS.google(this.returnTo() ?? ''),
  );
  protected readonly isSending = signal(false);
  protected readonly notice = signal('');
  protected readonly problem = signal('');
  protected readonly sentTo = signal('');
  protected readonly emailFields = computed(() => emailFields(this.sentTo()));
  protected readonly passwordFields = computed(() => passwordFields(this.sentTo()));
  protected readonly codeFields = CODE_FIELDS;
  protected readonly profileFields = PROFILE_FIELDS;
  protected readonly isForStore = computed(() => !!this.returnTo()?.startsWith('/business'));
  protected readonly isAdmin = computed(() => this.session.admin());
  private readonly isReady = signal(false);
  private readonly entry = linkedSignal<'email' | 'code' | 'password'>(() =>
    this.method() === 'code' ? 'email' : 'password',
  );
  private readonly service = inject(LoginService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  protected readonly step = computed<Step>(() => {
    if (!this.isReady()) return 'loading';
    return this.session.account() ? 'profile' : this.entry();
  });

  async ngOnInit(): Promise<void> {
    this.problem.set(GOOGLE_PROBLEMS[this.google() ?? ''] ?? '');
    void this.loadMethods();
    await this.session.load();
    this.isReady.set(!this.canLeave());
    if (this.canLeave()) await this.send(() => this.leave());
  }

  protected sendCode(email: string): Promise<void> {
    return this.send(async () => {
      await this.service.requestLoginCode(email);
      this.sentTo.set(email.trim());
      this.entry.set('code');
    });
  }

  protected resend(): Promise<void> {
    return this.send(async () => {
      await this.service.requestLoginCode(this.sentTo());
      this.notice.set('Te enviamos otro código. El anterior ya no sirve.');
    });
  }

  /** Cambia la forma de entrar y conserva el correo ya escrito. */
  protected choose(entry: 'email' | 'password', email: string): void {
    this.sentTo.set(email.trim());
    this.problem.set('');
    this.notice.set('');
    this.entry.set(entry);
  }

  protected signInWithPassword(email: string, password: string): Promise<void> {
    return this.send(async () => {
      this.session.start(await this.service.signInWithPassword(email, password));
      if (this.canLeave()) await this.leave();
    });
  }

  protected signIn(code: string): Promise<void> {
    return this.send(async () => {
      this.session.start(await this.service.signIn(this.sentTo(), code));
      if (this.canLeave()) await this.leave();
    });
  }

  protected completeProfile(name: string, dni: string): Promise<void> {
    return this.send(async () => {
      this.session.start(await this.service.completeProfile(name, dni));
      await this.leave();
    });
  }

  /** Si falla, quedan las otras formas de entrar. */
  private async loadMethods(): Promise<void> {
    const methods = await this.service.getLoginMethods().catch((): string[] => []);
    this.hasGoogle.set(methods.includes('google'));
  }

  private async send(action: () => Promise<void>): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.problem.set('');
    this.notice.set('');
    try {
      await action();
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }

  /** Administrar no exige nombre ni DNI; comprar y vender, sí. */
  private canLeave(): boolean {
    const isForAdmin = this.isAdmin() && !!this.returnTo()?.startsWith('/admin');
    return !!this.session.customer() || isForAdmin;
  }

  private async leave(): Promise<void> {
    const target = this.returnTo();
    await this.router.navigateByUrl(
      target?.startsWith('/') ? target : this.isAdmin() ? '/admin' : '/credits',
    );
  }
}
