import { render } from '../../../../testing.spec-helper';
import { TabsGenericComponent } from './tabs-generic.component';

describe('TabsGenericComponent', () => {
  it('marca la parte elegida', async () => {
    const tabs = [
      { id: 'a', label: 'Activas', count: 2 },
      { id: 'b', label: 'Todas' },
    ];
    const page = await render(TabsGenericComponent, { label: 'Filtro', tabs, selected: 'a' }, {});
    const pressed = () => page.element.querySelector('[aria-pressed=true]')?.textContent;
    expect(pressed()).toMatch(/Activas\s*2/);

    await page.click('Todas');
    expect(page.component.selected()).toBe('b');
    expect(pressed()).toContain('Todas');
  });
});
