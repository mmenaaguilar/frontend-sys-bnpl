import { openCalendar, render } from '../../../../testing.spec-helper';
import { DateGenericComponent } from './date-generic.component';

describe('DateGenericComponent', () => {
  const open = async () => {
    const page = await render(
      DateGenericComponent,
      {
        dateId: 'dato',
        label: 'Día',
        today: '2026-12-30',
        value: '2026-12-30',
        emptyLabel: 'Todos',
      },
      {},
    );
    const field = page.element.querySelector('input');
    return { ...page, field, calendar: openCalendar(page.element) };
  };

  it('muestra el día elegido en español y permite elegir otro', async () => {
    const { calendar, component, element, field } = await open();
    expect(element.querySelector('label')?.htmlFor).toBe(field?.id);
    expect(field?.value).toBe('30/12/2026');
    expect(calendar.selected()).toBe('Miércoles 30 de Diciembre de 2026');

    calendar.pick('Lunes 28 de Diciembre de 2026');
    expect(component.value()).toBe('2026-12-28');
  });

  it('no permite días futuros', async () => {
    const { calendar, component } = await open();
    calendar.pick('Jueves 31 de Diciembre de 2026');

    expect(component.value()).toBe('2026-12-30');
  });

  it('con los atajos quita el día o vuelve a hoy', async () => {
    const { calendar, component, field } = await open();
    calendar.press('Todos');
    await vi.waitFor(() => expect(field?.value).toBe(''));
    expect(component.value()).toBe('');
    expect(field?.placeholder).toBe('Todos');

    calendar.press('Hoy');
    await vi.waitFor(() => expect(field?.value).toBe('30/12/2026'));
  });

  it('al irse de la pantalla no deja el calendario', async () => {
    const { destroy } = await open();
    expect(document.querySelector('.flatpickr-calendar')).not.toBeNull();
    destroy();

    expect(document.querySelector('.flatpickr-calendar')).toBeNull();
  });
});
