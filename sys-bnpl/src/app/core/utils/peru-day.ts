const DAY_MS = 86_400_000;
const DAY = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'America/Lima',
});

/** Día en Perú, como `2026-12-30`. */
export const peruDay = (date: Date): string => DAY.format(date);

/** El día que cae `count` días antes. */
export const daysBefore = (day: string, count: number): string =>
  new Date(Date.parse(day) - count * DAY_MS).toISOString().slice(0, 10);

/** Comprueba que exista en el calendario. */
export const isDay = (text: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(text) &&
  !Number.isNaN(Date.parse(text)) &&
  daysBefore(text, 0) === text;
