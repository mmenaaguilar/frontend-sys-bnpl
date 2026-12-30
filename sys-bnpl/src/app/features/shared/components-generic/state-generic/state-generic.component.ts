import { Component, computed, input, output } from '@angular/core';
import { errorMessage } from '@core/utils/api-error';
import { NoticeGenericComponent } from '../notice-generic/notice-generic.component';

/** Mientras llegan los datos, o si no llegaron. Con `title`, el error ocupa la página. */
@Component({
  selector: 'app-state-generic',
  imports: [NoticeGenericComponent],
  templateUrl: './state-generic.component.html',
  styleUrl: './state-generic.component.css',
})
export class StateGenericComponent {
  readonly loading = input.required<string>();
  readonly error = input<unknown>();
  readonly title = input('');
  readonly retry = output<void>();
  protected readonly message = computed(() => errorMessage(this.error()));
}
