import { ApiError } from '@core/utils/api-error';
import { render } from '../../../testing.spec-helper';
import { ShellComponent } from './shell.component';

describe('ShellComponent', () => {
  it('pone la cabecera sobre el contenido', async () => {
    const page = await render(
      ShellComponent,
      {},
      {
        getAccount: async () => {
          throw new ApiError('Sin sesión.', 401);
        },
      },
    );

    expect(page.element.querySelector('app-header + main')).not.toBeNull();
  });
});
