import {
  Component,
  computed,
  effect,
  type ElementRef,
  inject,
  input,
  type OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';
import { errorMessage } from '../core/api/api-error';
import { BnplApi } from '../core/api/bnpl-api';
import { Session } from '../core/session/session';

type Step = 'loading' | 'email' | 'code' | 'password' | 'profile';

const GOOGLE_PROBLEMS: Record<string, string> = {
  failed: 'No pudimos entrar con Google. Inténtalo otra vez o usa un código.',
  unconfirmed: 'Google no confirma que ese correo sea tuyo. Entra con un código.',
};

/** Entrada con un código al correo, con contraseña o con Google. La primera vez también pide los datos. */
@Component({
  selector: 'app-login',
  imports: [RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  /** Página de esta aplicación a la que se quería entrar. */
  readonly returnTo = input<string>();
  /** Problema con el que se volvió de Google. */
  readonly google = input<string>();
  protected readonly hasGoogle = signal(false);
  protected readonly googleUrl = computed(
    () => `${environment.apiUrl}/auth/google?returnTo=${encodeURIComponent(this.returnTo() ?? '')}`,
  );
  protected readonly isDevelopment = !environment.production;
  protected readonly isSending = signal(false);
  protected readonly notice = signal('');
  protected readonly problem = signal('');
  protected readonly sentTo = signal('');
  protected readonly isAdmin = computed(() => this.session.admin());
  private readonly isReady = signal(false);
  private readonly entry = signal<'email' | 'code' | 'password'>('email');
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly api = inject(BnplApi);
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected readonly step = computed<Step>(() => {
    if (!this.isReady()) return 'loading';
    return this.session.account() ? 'profile' : this.entry();
  });

  constructor() {
    effect(() => this.field()?.nativeElement.focus());
  }

  async ngOnInit(): Promise<void> {
    this.problem.set(GOOGLE_PROBLEMS[this.google() ?? ''] ?? '');
    void this.loadMethods();
    await this.session.load();
    this.isReady.set(!this.canLeave());
    if (this.canLeave()) await this.send(() => this.leave());
  }

  protected sendCode(event: Event, email: string): Promise<void> {
    event.preventDefault();
    return this.send(async () => {
      await this.session.requestCode(email);
      this.sentTo.set(email.trim());
      this.entry.set('code');
    });
  }

  protected resend(): Promise<void> {
    return this.send(async () => {
      await this.session.requestCode(this.sentTo());
      this.notice.set('Te enviamos otro código. El anterior ya no sirve.');
    });
  }

  protected usePassword(email: string): void {
    this.sentTo.set(email.trim());
    this.problem.set('');
    this.entry.set('password');
  }

  protected signInWithPassword(event: Event, email: string, password: string): Promise<void> {
    event.preventDefault();
    return this.send(async () => {
      await this.session.signInWithPassword(email, password);
      if (this.canLeave()) await this.leave();
    });
  }

  protected useEmail(): void {
    this.problem.set('');
    this.notice.set('');
    this.entry.set('email');
  }

  protected signIn(event: Event, code: string): Promise<void> {
    event.preventDefault();
    return this.send(async () => {
      await this.session.signIn(this.sentTo(), code);
      if (this.canLeave()) await this.leave();
    });
  }

  protected completeProfile(event: Event, name: string, dni: string): Promise<void> {
    event.preventDefault();
    return this.send(async () => {
      await this.session.completeProfile(name, dni);
      await this.leave();
    });
  }

  /** Si falla, quedan las otras formas de entrar. */
  private async loadMethods(): Promise<void> {
    const methods = await this.api.getLoginMethods().catch((): string[] => []);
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
