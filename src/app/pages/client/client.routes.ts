import { Routes } from '@angular/router';

export const CLIENT_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'main' },
  { path: 'main', loadComponent: () => import('./main/main').then(m => m.Main) },
  { path: 'trainers', loadComponent: () => import('./trainers/trainers').then(m => m.Trainers) },
  { path: 'calendar', loadComponent: () => import('./calendar/calendar').then(m => m.Calendar) },
];
