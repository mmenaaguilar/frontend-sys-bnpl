import { Component, inject, input, resource, signal } from '@angular/core';
import { errorMessage } from '../core/api/api-error';
import { BnplApi } from '../core/api/bnpl-api';
import { PeruDatePipe } from '../core/format/peru-date.pipe';

/** Personas que ayudan al dueño a manejar la tienda. */
@Component({
  selector: 'app-merchant-team',
  imports: [PeruDatePipe],
  template: `
    <h2>Colaboradores</h2>
    <p>
      Ven ventas y avisos, y cambian el nombre y las direcciones. No pueden cambiar las claves ni
      los datos de la empresa, invitar a otros ni desvincular la tienda.
    </p>
    <div aria-live="polite">
      @if (notice()) {
        <p class="notice success">{{ notice() }}</p>
      }
      @if (problem()) {
        <p class="notice danger">{{ problem() }}</p>
      }
    </div>
    @if (team.error(); as error) {
      <p class="notice danger" role="alert">{{ errorMessage(error) }}</p>
      <button class="button" type="button" (click)="team.reload()">Reintentar</button>
    } @else if (team.value(); as data) {
      <ul>
        @for (person of data.collaborators; track person.accountId) {
          <li>
            <strong>{{ person.name ?? person.email }}</strong>
            <span>{{ person.email }}, desde el {{ person.addedAt | peruDate }}</span>
            <button
              class="button secondary"
              type="button"
              [disabled]="isSending()"
              (click)="remove(person.accountId)"
            >
              Quitar a {{ person.name ?? person.email }}
            </button>
          </li>
        }
        @for (invitation of data.invitations; track invitation.id) {
          <li>
            <strong>{{ invitation.email }}</strong>
            <span
              >Aún no acepta. La invitación vence el {{ invitation.expiresAt | peruDate }}.</span
            >
            <label [for]="invitation.id">Enlace para {{ invitation.email }}</label>
            <input
              #link
              [id]="invitation.id"
              readonly
              [value]="linkTo(invitation.id)"
              (focus)="link.select()"
            />
            <div class="actions">
              <button class="button" type="button" (click)="copy(link.value)">Copiar enlace</button>
              <button
                class="button secondary"
                type="button"
                [disabled]="isSending()"
                (click)="cancel(invitation.id)"
              >
                Cancelar invitación
              </button>
            </div>
          </li>
        }
      </ul>
      <form (submit)="invite($event, email)">
        <label for="collaborator">Correo de la persona</label>
        <input #email id="collaborator" type="email" maxlength="254" required />
        <button class="button" [disabled]="isSending()">Crear invitación</button>
      </form>
    } @else {
      <p role="status">Cargando colaboradores…</p>
    }
  `,
  styleUrls: ['../business/form.css', './merchant-team.css'],
})
export class MerchantTeam {
  readonly merchantId = input.required<string>();
  private readonly api = inject(BnplApi);
  protected readonly team = resource({
    params: () => this.merchantId(),
    loader: ({ params }) => this.api.getTeam(params),
  });
  protected readonly isSending = signal(false);
  protected readonly notice = signal('');
  protected readonly problem = signal('');
  protected readonly errorMessage = errorMessage;

  protected linkTo(invitationId: string): string {
    return `${location.origin}/invitations/${invitationId}`;
  }

  protected invite(event: Event, email: HTMLInputElement): Promise<void> {
    event.preventDefault();
    return this.send(async () => {
      await this.api.invite(this.merchantId(), email.value);
      email.value = '';
      return 'Invitación creada. Copia el enlace y envíaselo: solo sirve con su correo.';
    });
  }

  protected cancel(invitationId: string): Promise<void> {
    return this.send(async () => {
      await this.api.cancelInvitation(this.merchantId(), invitationId);
      return 'Invitación cancelada.';
    });
  }

  protected remove(accountId: string): Promise<void> {
    return this.send(async () => {
      await this.api.removeCollaborator(this.merchantId(), accountId);
      return 'Ya no maneja la tienda. Si conocía las claves, cámbialas.';
    });
  }

  protected async copy(link: string): Promise<void> {
    this.problem.set('');
    this.notice.set('');
    try {
      await navigator.clipboard.writeText(link);
      this.notice.set('Enlace copiado.');
    } catch {
      this.problem.set('No pudimos copiarlo. Selecciona el enlace y cópialo tú.');
    }
  }

  private async send(action: () => Promise<string>): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.notice.set('');
    this.problem.set('');
    try {
      this.notice.set(await action());
      this.team.reload();
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
