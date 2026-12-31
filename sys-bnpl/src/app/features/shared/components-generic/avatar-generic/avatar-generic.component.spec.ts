import { render } from '../../../../testing.spec-helper';
import { AvatarGenericComponent } from './avatar-generic.component';

describe('AvatarGenericComponent', () => {
  it('muestra la inicial en mayúscula', async () => {
    const page = await render(AvatarGenericComponent, { name: ' ñusta' }, {});

    expect(page.text().trim()).toBe('Ñ');
  });
});
