import { Component, inject, input, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { errorMessage } from '../core/api/api-error';
import { BnplApi } from '../core/api/bnpl-api';
import { PeruDatePipe } from '../core/format/peru-date.pipe';
import { Session } from '../core/session/session';

/** Invitación para colaborar en una tienda. */
@Component({
  selector: 'app-invitation',
  imports: [PeruDatePipe],
  template: `
    @if (invitation.error(); as error) {
      <h1>No puedes usar esta invitación</h1>
      <p class="notice danger" role="alert">{{ errorMessage(error) }}</p>
      <p>
        Entraste como {{ session.account()?.email }}. Si te invitaron con otro correo, sal y vuelve
        a abrir el enlace.
      </p>
    } @else if (invitation.value(); as data) {
      <h1>Te invitaron a manejar {{ data.merchantName }}</h1>
      <p>
        Verás sus ventas y avisos, y podrás cambiar su nombre y sus direcciones. No podrás comprar
        en esa tienda con esta cuenta.
      </p>
      <p>La invitación vence el {{ data.expiresAt | peruDate }}.</p>
      @if (problem()) {
        <p class="notice danger" role="alert">{{ problem() }}</p>
      }
      <button class="button" type="button" [disabled]="isSending()" (click)="accept()">
        Aceptar invitación
      </button>
    } @else {
      <p role="status">Cargando la invitación…</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: 1.25rem;
    }
  `,
})
export class InvitationPage {
  readonly id = input.required<string>();
  private readonly api = inject(BnplApi);
  private readonly router = inject(Router);
  protected readonly session = inject(Session);
  protected readonly invitation = resource({
    params: () => this.id(),
    loader: ({ params }) => this.api.getInvitation(params),
  });
  protected readonly isSending = signal(false);
  protected readonly problem = signal('');
  protected readonly errorMessage = errorMessage;

  protected async accept(): Promise<void> {
    if (this.isSending()) return;
    this.isSending.set(true);
    this.problem.set('');
    try {
      const { merchantId } = await this.api.acceptInvitation(this.id());
      await this.session.refresh();
      await this.router.navigate(['/business', merchantId]);
    } catch (error) {
      this.problem.set(errorMessage(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
