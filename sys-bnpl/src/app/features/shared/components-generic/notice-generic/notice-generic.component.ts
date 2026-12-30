import { Component, input } from '@angular/core';

/** Aviso destacado. Si aparece solo, agrégale `role="alert"` o `role="status"`. */
@Component({
  selector: 'app-notice-generic',
  templateUrl: './notice-generic.component.html',
  styleUrl: './notice-generic.component.css',
  host: { '[class]': 'type()' },
})
export class NoticeGenericComponent {
  readonly type = input<'info' | 'success' | 'danger'>('info');
}
