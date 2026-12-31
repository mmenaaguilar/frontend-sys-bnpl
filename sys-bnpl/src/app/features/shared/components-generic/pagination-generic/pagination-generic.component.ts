import { booleanAttribute, Component, computed, input, output } from '@angular/core';
import { PAGE_SIZES, pagesAround } from './pagination-generic.variable';

/** Pie de una lista por partes: cuántos se ven, qué parte es y sus páginas. Admite otros botones al lado del selector. */
@Component({
  selector: 'app-pagination-generic',
  templateUrl: './pagination-generic.component.html',
  styleUrl: './pagination-generic.component.css',
  host: { '[class.simple]': 'isSimple()' },
})
export class PaginationGenericComponent {
  /** Qué se cuenta, en plural, como «pedidos». */
  readonly items = input.required<string>();
  readonly page = input.required<number>();
  readonly size = input.required<number>();
  readonly total = input.required<number>();
  /** Solo las páginas, al centro, para una lista de tamaño fijo. */
  readonly isSimple = input(false, { transform: booleanAttribute });
  readonly pageChange = output<number>();
  readonly sizeChange = output<number>();
  protected readonly sizes = PAGE_SIZES;
  protected readonly last = computed(() => Math.max(1, Math.ceil(this.total() / this.size())));
  protected readonly pages = computed(() => pagesAround(this.page(), this.last()));
  protected readonly from = computed(() => (this.page() - 1) * this.size() + 1);
  protected readonly to = computed(() => Math.min(this.page() * this.size(), this.total()));

  protected go(page: number): void {
    if (page >= 1 && page <= this.last() && page !== this.page()) this.pageChange.emit(page);
  }
}
