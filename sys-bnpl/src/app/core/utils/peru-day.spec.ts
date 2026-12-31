import { daysBefore, isDay, peruDay } from './peru-day';

describe('peruDay', () => {
  it('cambia de día a la medianoche de Perú', () => {
    expect(peruDay(new Date('2026-12-31T04:59:59Z'))).toBe('2026-12-30');
    expect(peruDay(new Date('2026-12-31T05:00:00Z'))).toBe('2026-12-31');
  });

  it('retrocede entre meses y años', () => {
    expect(daysBefore('2027-01-01', 1)).toBe('2026-12-31');
    expect(daysBefore('2026-03-01', 1)).toBe('2026-02-28');
  });

  it('reconoce los días que existen', () => {
    expect(isDay('2026-12-30')).toBe(true);
    for (const text of ['', 'hoy', '2026-02-31', '30/12/2026']) expect(isDay(text)).toBe(false);
  });
});
