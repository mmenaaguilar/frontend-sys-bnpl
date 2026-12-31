import { render } from '../../../../testing.spec-helper';
import { BadgeGenericComponent } from './badge-generic.component';

describe('BadgeGenericComponent', () => {
  it('se distingue por su tono', async () => {
    const page = await render(BadgeGenericComponent, { tone: 'warning' }, {});

    expect(page.element.className).toBe('warning');
  });
});
