import { Pipe, type PipeTransform } from '@angular/core';
import type { Money } from '@core/models/money.model';

const SYMBOLS: Record<Money['currency'], string> = { PEN: 'S/', USD: 'US$' };
const FORMAT = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 });

/** Convierte 7500 céntimos en `S/ 75.00`. */
@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  transform({ cents, currency }: Money): string {
    return `${SYMBOLS[currency]} ${FORMAT.format(cents / 100)}`;
  }
}
