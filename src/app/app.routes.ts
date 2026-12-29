import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'sys-bnpl',
    loadComponent: () => import('./home/home').then((file) => file.Home),
  },
  {
    path: '**',
    title: 'Página no encontrada | sys-bnpl',
    loadComponent: () => import('./not-found/not-found').then((file) => file.NotFound),
  },
];
