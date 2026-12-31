import { Component, input, model, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectComponent } from '@ng-select/ng-select';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

/** Lista para elegir una opción, que también se busca escribiendo. */
@Component({
  selector: 'app-select-generic',
  imports: [FormsModule, NgSelectComponent],
  templateUrl: './select-generic.component.html',
  styleUrl: './select-generic.component.css',
  encapsulation: ViewEncapsulation.None,
})
export class SelectGenericComponent {
  readonly selectId = input.required<string>();
  readonly label = input.required<string>();
  readonly options = input.required<readonly SelectOption[]>();
  readonly value = model.required<string>();
}
