import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, contentChildren, input, output } from '@angular/core';
import { PaginationGenericComponent } from '../pagination-generic/pagination-generic.component';
import { StateGenericComponent } from '../state-generic/state-generic.component';
import { TableCellDirective } from './table-cell.directive';

export interface TableColumn {
  readonly id: string;
  readonly title: string;
  /** Los montos van a la derecha. */
  readonly align?: 'end';
}

/**
 * Tabla con título y filtros arriba, y páginas y botón de actualizar abajo. Quien la usa le da los datos
 * y dibuja cada columna con `appTableCell`. En pantallas angostas, cada fila es una ficha.
 */
@Component({
  selector: 'app-table-generic',
  imports: [NgTemplateOutlet, PaginationGenericComponent, StateGenericComponent],
  templateUrl: './table-generic.component.html',
  styleUrl: './table-generic.component.css',
})
export class TableGenericComponent<T extends { readonly id: string }> {
  readonly title = input.required<string>();
  /** Qué se cuenta, en plural, como «pedidos». */
  readonly items = input.required<string>();
  readonly columns = input.required<readonly TableColumn[]>();
  /** Sin filas todavía, muestra que está cargando. */
  readonly rows = input.required<readonly T[] | undefined>();
  readonly empty = input.required<string>();
  readonly isLoading = input(false);
  readonly error = input<unknown>();
  readonly page = input(1);
  readonly size = input(5);
  readonly total = input(0);
  readonly pageChange = output<number>();
  readonly sizeChange = output<number>();
  readonly refresh = output();
  private readonly cells = contentChildren<TableCellDirective<T>>(TableCellDirective);
  protected readonly templates = computed(
    () => new Map(this.cells().map((cell) => [cell.column(), cell.template])),
  );
}
