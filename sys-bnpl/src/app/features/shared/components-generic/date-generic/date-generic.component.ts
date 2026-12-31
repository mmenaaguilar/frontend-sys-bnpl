import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import flatpickr from 'flatpickr';
import type { Instance } from 'flatpickr/dist/types/instance';
import { SPANISH } from './date-generic.variable';

/** Campo que abre un calendario para elegir un día, hasta hoy. */
@Component({
  selector: 'app-date-generic',
  templateUrl: './date-generic.component.html',
  styleUrl: './date-generic.component.css',
  encapsulation: ViewEncapsulation.None,
})
export class DateGenericComponent {
  readonly dateId = input.required<string>();
  readonly label = input.required<string>();
  /** El último día que se puede elegir, como `2026-12-30`. */
  readonly today = input.required<string>();
  /** Qué significa no elegir un día. Con este texto se puede quitar el elegido. */
  readonly emptyLabel = input<string>();
  /** Como `2026-12-30`, o vacío. */
  readonly value = model.required<string>();
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly shortcuts = viewChild.required<ElementRef<HTMLElement>>('shortcuts');
  private readonly calendar = signal<Instance | undefined>(undefined);

  constructor() {
    afterNextRender(() => this.calendar.set(this.create()));
    effect(() => {
      const calendar = this.calendar();
      calendar?.set({ now: this.today(), maxDate: this.today() });
      calendar?.setDate(this.value());
    });
    inject(DestroyRef).onDestroy(() => this.calendar()?.destroy());
  }

  protected choose(day: string): void {
    this.value.set(day);
    this.field().nativeElement.focus();
    this.calendar()?.close();
  }

  private create(): Instance {
    const calendar = flatpickr(this.field().nativeElement, {
      ariaDateFormat: 'l j \\d\\e F \\d\\e Y',
      dateFormat: 'd/m/Y',
      disableMobile: true,
      locale: SPANISH,
      parseDate: (day) => {
        const [year, month, date] = day.split('-').map(Number);
        return new Date(year, month - 1, date);
      },
      onChange: ([date], _text, instance) => {
        if (date) this.value.set(instance.formatDate(date, 'Y-m-d'));
      },
    });
    calendar.calendarContainer.append(this.shortcuts().nativeElement);
    return calendar;
  }
}
