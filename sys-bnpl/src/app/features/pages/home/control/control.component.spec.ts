import { render } from '../../../../testing.spec-helper';
import { ControlComponent } from './control.component';

describe('ControlComponent', () => {
  it('dice qué puede hacer cada quien', async () => {
    const page = await render(ControlComponent, {}, {});

    expect(page.text()).toContain('hasta 10 colaboradores');
    expect(page.text()).toContain('solo el dueño cambia las claves');
  });
});
