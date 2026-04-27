import { Routes } from '@angular/router';

export const TRAINER_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'main' },
  { path: 'main', loadComponent: () => import('./main/main').then(m => m.Main) },
  { path: 'requests', loadComponent: () => import('./requests/requests').then(m => m.Requests) },
  { path: 'calendar', loadComponent: () => import('./calendar/calendar').then(m => m.Calendar) },
];
