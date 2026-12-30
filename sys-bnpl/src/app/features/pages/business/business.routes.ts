import type { Routes } from '@angular/router';
import { sessionGuard, storesGuard } from '@core/guards/session.guard';

export const businessRoutes: Routes = [
  {
    path: 'business',
    title: 'Mis tiendas | sys-bnpl',
    canActivate: [storesGuard],
    loadComponent: () =>
      import('./merchants/merchants.component').then((file) => file.MerchantsComponent),
  },
  {
    path: 'business/register',
    title: 'Registrar una tienda | sys-bnpl',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./register-merchant/register-merchant.component').then(
        (file) => file.RegisterMerchantComponent,
      ),
  },
  {
    path: 'business/:id',
    title: 'Tu tienda | sys-bnpl',
    canActivate: [storesGuard],
    loadComponent: () =>
      import('./merchant-detail/merchant-detail.component').then(
        (file) => file.MerchantDetailComponent,
      ),
  },
  {
    path: 'invitations/:id',
    title: 'Invitación | sys-bnpl',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./invitation/invitation.component').then((file) => file.InvitationComponent),
  },
];
