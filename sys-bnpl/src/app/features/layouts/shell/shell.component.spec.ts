import { ApiError } from '@core/utils/api-error';
import { render } from '../../../testing.spec-helper';
import { ShellComponent } from './shell.component';

describe('ShellComponent', () => {
  it('pone el contenido entre la cabecera y el pie', async () => {
    const page = await render(
      ShellComponent,
      {},
      {
        getAccount: async () => {
          throw new ApiError('Sin sesión.', 401);
        },
      },
    );

    expect(page.element.querySelector('app-header + main + app-footer')).not.toBeNull();
  });
});
