import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'main' },
  { path: 'main', loadComponent: () => import('./logs/logs').then(m => m.Logs) },
  { path: 'trainers', loadComponent: () => import('./trainers/trainers').then(m => m.Trainers) },
  { path: 'users', loadComponent: () => import('./users/users').then(m => m.Users) },
  { path: 'settings', loadComponent: () => import('./settings/settings').then(m => m.Settings) }
];
