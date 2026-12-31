import { Component, signal } from '@angular/core';
import { render } from '../../../../testing.spec-helper';
import { TableCellDirective } from './table-cell.directive';
import { TableGenericComponent } from './table-generic.component';

@Component({
  imports: [TableCellDirective, TableGenericComponent],
  template: `
    <app-table-generic
      title="Frutas"
      items="frutas"
      empty="No hay frutas."
      [columns]="columns"
      [rows]="rows()"
      [total]="9"
      [error]="error()"
      (pageChange)="page.set($event)"
      (refresh)="refreshed()"
    >
      <button>Filtro</button>
      <ng-template appTableCell="name" [appTableCellOf]="rows() ?? []" let-fruit>
        <b>{{ fruit.name }}</b>
      </ng-template>
    </app-table-generic>
  `,
})
class HostComponent {
  readonly columns = [{ id: 'name', title: 'Nombre' }];
  readonly rows = signal<{ id: string; name: string }[] | undefined>(undefined);
  readonly error = signal<unknown>(undefined);
  readonly page = signal(1);
  readonly refreshed = vi.fn();
}

describe('TableGenericComponent', () => {
  it('muestra que carga, las filas con sus celdas propias y el texto sin datos', async () => {
    const { component, element, text } = await render(HostComponent, {}, {});
    expect(text()).toContain('Cargando frutas…');
    expect(text()).toContain('Filtro');

    component.rows.set([{ id: '1', name: 'Lúcuma' }]);
    await vi.waitFor(() => expect(element.querySelector('td b')?.textContent).toBe('Lúcuma'));
    expect(element.querySelector('th')?.textContent).toContain('Nombre');

    component.rows.set([]);
    await vi.waitFor(() => expect(text()).toContain('No hay frutas.'));
    expect(element.querySelector('table')).toBeNull();
    expect(text()).toContain('Actualizar frutas');
  });

  it('avisa al cambiar de página, al actualizar y al reintentar', async () => {
    const page = await render(HostComponent, {}, {});
    page.component.rows.set([{ id: '1', name: 'Lúcuma' }]);
    await vi.waitFor(() => expect(page.element.querySelector('nav')).not.toBeNull());
    await page.click('Página siguiente');
    expect(page.component.page()).toBe(2);
    await page.click('Actualizar frutas');
    expect(page.component.refreshed).toHaveBeenCalledOnce();

    page.component.error.set(new Error());
    await vi.waitFor(() => expect(page.element.querySelector('[role=alert]')).not.toBeNull());
    await page.click('Reintentar');
    expect(page.component.refreshed).toHaveBeenCalledTimes(2);
  });
});
