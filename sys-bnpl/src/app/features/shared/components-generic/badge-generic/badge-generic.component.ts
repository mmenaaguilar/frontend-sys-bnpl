import { Component, input } from '@angular/core';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger';

/** Etiqueta corta con el estado de algo. El texto lo dice y el color lo refuerza. */
@Component({
  selector: 'app-badge-generic',
  templateUrl: './badge-generic.component.html',
  styleUrl: './badge-generic.component.css',
  host: { '[class]': 'tone()' },
})
export class BadgeGenericComponent {
  readonly tone = input<BadgeTone>('neutral');
}
