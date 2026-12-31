import { Directive, inject, input, TemplateRef } from '@angular/core';

/** Cómo se dibuja una columna de `app-table-generic`. Recibe la fila. */
@Directive({ selector: 'ng-template[appTableCell]' })
export class TableCellDirective<T> {
  /** `id` de la columna. */
  readonly column = input.required<string>({ alias: 'appTableCell' });
  /** Las filas, para que la plantilla conozca su tipo. */
  readonly rows = input.required<readonly T[]>({ alias: 'appTableCellOf' });
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: TableCellDirective<T>,
    _context: unknown,
  ): _context is { $implicit: T } {
    return true;
  }
}
