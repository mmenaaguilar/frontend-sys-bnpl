import { render } from '../../../../testing.spec-helper';
import { RegisterMerchantComponent } from './register-merchant.component';

describe('RegisterMerchantComponent', () => {
  it('invita a ser dueño y empieza por la empresa', async () => {
    const { text } = await render(RegisterMerchantComponent, {}, {});

    expect(text()).toContain('Regístrate como dueño');
    await vi.waitFor(() => expect(text()).toContain('Nombre de la tienda'));
  });
});
