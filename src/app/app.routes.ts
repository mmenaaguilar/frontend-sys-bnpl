import type { Routes } from '@angular/router';
import { adminGuard, sessionGuard, storesGuard } from './core/session/session.guard';
import { Shell } from './layout/shell';

export const routes: Routes = [
  {
    path: 'simulated-gateway/charges/:code',
    title: 'Pasarela simulada',
    loadComponent: () =>
      import('./simulated-gateway/simulated-gateway').then((file) => file.SimulatedGateway),
  },
  {
    path: '',
    component: Shell,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'sys-bnpl',
        loadComponent: () => import('./home/home').then((file) => file.Home),
      },
      {
        path: 'login',
        title: 'Entrar | sys-bnpl',
        loadComponent: () => import('./login/login').then((file) => file.Login),
      },
      {
        path: 'checkout/:orderId',
        title: 'Confirmar compra | sys-bnpl',
        canActivate: [sessionGuard],
        loadComponent: () => import('./checkout/checkout').then((file) => file.Checkout),
      },
      {
        path: 'account',
        title: 'Mi cuenta | sys-bnpl',
        canActivate: [sessionGuard],
        loadComponent: () => import('./account/account').then((file) => file.AccountPage),
      },
      {
        path: 'credits',
        title: 'Mis compras | sys-bnpl',
        canActivate: [sessionGuard],
        loadComponent: () => import('./credits/credits').then((file) => file.Credits),
      },
      {
        path: 'credits/:id',
        title: 'Tu compra | sys-bnpl',
        canActivate: [sessionGuard],
        loadComponent: () =>
          import('./credit-detail/credit-detail').then((file) => file.CreditDetail),
      },
      {
        path: 'business',
        title: 'Mis tiendas | sys-bnpl',
        canActivate: [storesGuard],
        loadComponent: () => import('./business/business').then((file) => file.Business),
      },
      {
        path: 'business/register',
        title: 'Registrar una tienda | sys-bnpl',
        canActivate: [sessionGuard],
        loadComponent: () =>
          import('./business/register-merchant').then((file) => file.RegisterMerchant),
      },
      {
        path: 'business/:id',
        title: 'Tu tienda | sys-bnpl',
        canActivate: [storesGuard],
        loadComponent: () =>
          import('./merchant-detail/merchant-detail').then((file) => file.MerchantDetail),
      },
      {
        path: 'invitations/:id',
        title: 'Invitación | sys-bnpl',
        canActivate: [sessionGuard],
        loadComponent: () => import('./invitation/invitation').then((file) => file.InvitationPage),
      },
      {
        path: 'admin',
        title: 'Gestión | sys-bnpl',
        canActivate: [adminGuard],
        loadComponent: () => import('./admin/admin').then((file) => file.Admin),
      },
      {
        path: '**',
        title: 'Página no encontrada | sys-bnpl',
        loadComponent: () => import('./not-found/not-found').then((file) => file.NotFound),
      },
    ],
  },
];
