import type { Routes } from '@angular/router';
import { sessionGuard } from '@core/guards/session.guard';

export const purchasesRoutes: Routes = [
  {
    path: 'checkout/:orderId',
    title: 'Confirmar compra | sys-bnpl',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./checkout/checkout.component').then((file) => file.CheckoutComponent),
  },
  {
    path: 'credits',
    title: 'Mis compras | sys-bnpl',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./credits/credits.component').then((file) => file.CreditsComponent),
  },
  {
    path: 'credits/:id',
    title: 'Tu compra | sys-bnpl',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./credit-detail/credit-detail.component').then((file) => file.CreditDetailComponent),
  },
];
