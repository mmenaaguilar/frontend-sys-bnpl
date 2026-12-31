import { Component, computed, input, model } from '@angular/core';

/** Control deslizante para elegir un número. */
@Component({
  selector: 'app-range-generic',
  templateUrl: './range-generic.component.html',
  styleUrl: './range-generic.component.css',
})
export class RangeGenericComponent {
  readonly label = input.required<string>();
  /** Valor como se lee, por ejemplo con su moneda. */
  readonly valueText = input.required<string>();
  readonly min = input.required<number>();
  readonly max = input.required<number>();
  readonly step = input(1);
  readonly value = model.required<number>();
  protected readonly progress = computed(
    () => ((this.value() - this.min()) / (this.max() - this.min())) * 100,
  );
}
