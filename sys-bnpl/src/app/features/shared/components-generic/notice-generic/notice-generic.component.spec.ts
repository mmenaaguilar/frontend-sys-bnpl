import { render } from '../../../../testing.spec-helper';
import { NoticeGenericComponent } from './notice-generic.component';

describe('NoticeGenericComponent', () => {
  it('se distingue por su tipo', async () => {
    const page = await render(NoticeGenericComponent, { type: 'danger' }, {});

    expect(page.element.className).toBe('danger');
  });
});
