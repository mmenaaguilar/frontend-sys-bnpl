import type { Routes } from '@angular/router';
import { sessionGuard } from '@core/guards/session.guard';

export const accountRoutes: Routes = [
  {
    path: 'login',
    title: 'Entrar | sys-bnpl',
    loadComponent: () => import('./login/login.component').then((file) => file.LoginComponent),
  },
  {
    path: 'account',
    title: 'Mi cuenta | sys-bnpl',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./my-account/my-account.component').then((file) => file.MyAccountComponent),
  },
];
