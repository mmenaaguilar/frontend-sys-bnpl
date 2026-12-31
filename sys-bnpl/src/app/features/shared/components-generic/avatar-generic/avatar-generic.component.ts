import { Component, computed, input } from '@angular/core';

/** Inicial de una persona o de una tienda. El nombre va escrito al lado, por eso no se lee en voz alta. */
@Component({
  selector: 'app-avatar-generic',
  templateUrl: './avatar-generic.component.html',
  styleUrl: './avatar-generic.component.css',
  host: { 'aria-hidden': 'true' },
})
export class AvatarGenericComponent {
  readonly name = input.required<string>();
  protected readonly initial = computed(() => this.name().trim().charAt(0).toUpperCase());
}
