import { Pipe, type PipeTransform } from '@angular/core';

const FORMAT = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'long',
  timeZone: 'America/Lima',
});

/** Día y mes en Perú, sin importar dónde esté el navegador. */
@Pipe({ name: 'peruDate' })
export class PeruDatePipe implements PipeTransform {
  transform(date: string): string {
    return FORMAT.format(new Date(date));
  }
}
