import { Component, input, model } from '@angular/core';

export interface Tab {
  readonly id: string;
  readonly label: string;
  /** Cuántos hay, si ayuda a elegir. */
  readonly count?: number;
}

/** Botones para elegir qué parte se ve. */
@Component({
  selector: 'app-tabs-generic',
  templateUrl: './tabs-generic.component.html',
  styleUrl: './tabs-generic.component.css',
  host: { role: 'group', '[attr.aria-label]': 'label()' },
})
export class TabsGenericComponent {
  readonly label = input.required<string>();
  readonly tabs = input.required<readonly Tab[]>();
  readonly selected = model.required<string>();
}
