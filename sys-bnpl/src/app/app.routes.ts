import type { Routes } from '@angular/router';
import { adminGuard } from '@core/guards/session.guard';
import { accountRoutes } from './features/account/account.routes';
import { ShellComponent } from './features/layouts/shell/shell.component';
import { businessRoutes } from './features/pages/business/business.routes';
import { purchasesRoutes } from './features/pages/purchases/purchases.routes';

export const routes: Routes = [
  {
    path: 'simulated-gateway/charges/:code',
    title: 'Pasarela simulada',
    loadComponent: () =>
      import('./features/pages/simulated-gateway/simulated-gateway.component').then(
        (file) => file.SimulatedGatewayComponent,
      ),
  },
  {
    path: '',
    component: ShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'sys-bnpl',
        data: { isLanding: true },
        loadComponent: () =>
          import('./features/pages/home/home.component').then((file) => file.HomeComponent),
      },
      {
        path: 'stores',
        title: 'Para tiendas | sys-bnpl',
        data: { isLanding: true },
        loadComponent: () =>
          import('./features/pages/stores/stores.component').then((file) => file.StoresComponent),
      },
      {
        path: 'docs',
        title: 'Documentación | sys-bnpl',
        loadComponent: () =>
          import('./features/pages/docs/docs.component').then((file) => file.DocsComponent),
      },
      ...accountRoutes,
      ...purchasesRoutes,
      ...businessRoutes,
      {
        path: 'admin',
        title: 'Gestión | sys-bnpl',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/pages/admin/admin.component').then((file) => file.AdminComponent),
      },
      {
        path: '**',
        title: 'Página no encontrada | sys-bnpl',
        loadComponent: () =>
          import('./features/pages/not-found/not-found.component').then(
            (file) => file.NotFoundComponent,
          ),
      },
    ],
  },
];
