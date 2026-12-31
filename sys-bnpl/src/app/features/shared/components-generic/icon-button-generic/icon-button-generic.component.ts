import { Component, computed, input, output } from '@angular/core';
import { ICONS } from './icon-button-generic.variable';

/** Botón que solo muestra un ícono, para las acciones de una fila. */
@Component({
  selector: 'app-icon-button-generic',
  templateUrl: './icon-button-generic.component.html',
  styleUrl: './icon-button-generic.component.css',
})
export class IconButtonGenericComponent {
  readonly icon = input.required<keyof typeof ICONS>();
  /** Lo que se lee al pasar el mouse. */
  readonly hint = input.required<string>();
  /** Qué hace exactamente, para un lector de pantalla. */
  readonly label = input.required<string>();
  /** Su color. `danger` es gris y se pone rojo al pasar el mouse. */
  readonly tone = input<'primary' | 'neutral' | 'success' | 'warning' | 'danger'>('primary');
  readonly isSending = input(false);
  readonly pressed = output();
  protected readonly path = computed(() => ICONS[this.icon()]);
}
