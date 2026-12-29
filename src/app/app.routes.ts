import type { Routes } from '@angular/router';
import { sessionGuard } from './core/session/session.guard';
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
        title: 'Elegir cliente | sys-bnpl',
        loadComponent: () => import('./login/login').then((file) => file.Login),
      },
      {
        path: 'checkout/:orderId',
        title: 'Confirmar compra | sys-bnpl',
        canActivate: [sessionGuard],
        loadComponent: () => import('./checkout/checkout').then((file) => file.Checkout),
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
        path: '**',
        title: 'Página no encontrada | sys-bnpl',
        loadComponent: () => import('./not-found/not-found').then((file) => file.NotFound),
      },
    ],
  },
];
