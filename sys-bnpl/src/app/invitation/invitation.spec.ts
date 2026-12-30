import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ApiError } from '../core/api/api-error';
import type { BnplApi } from '../core/api/bnpl-api';
import { render } from '../testing.spec-helper';
import { InvitationPage } from './invitation';

describe('InvitationPage', () => {
  const open = (api: Partial<BnplApi>) =>
    render(
      InvitationPage,
      { id: 'i-1' },
      {
        getAccount: async () => {
          throw new ApiError('Sin sesión.', 401);
        },
        ...api,
      },
    );

  it('al aceptar entra a la tienda', async () => {
    const acceptInvitation = vi.fn(async () => ({ merchantId: 'store-1' }));
    const page = await open({
      getInvitation: async () => ({
        merchantName: 'Café Rosa',
        expiresAt: '2026-01-17T12:00:00Z',
      }),
      acceptInvitation,
    });
    await vi.waitFor(() => expect(page.text()).toContain('manejar Café Rosa'));
    await page.click('Aceptar invitación');

    expect(acceptInvitation).toHaveBeenCalledWith('i-1');
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/business/store-1'));
  });

  it('explica una invitación vencida o ajena', async () => {
    const page = await open({
      getInvitation: async () => {
        throw new ApiError('La invitación venció o es para otro correo.', 422);
      },
    });

    await vi.waitFor(() => expect(page.text()).toContain('venció o es para otro correo'));
    expect(page.text()).not.toContain('Aceptar invitación');
  });
});
