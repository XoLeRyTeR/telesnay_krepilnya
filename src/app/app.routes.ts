import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Routes, Router } from '@angular/router';
import { NotFound } from './shared/not-found/not-found';
import { authMatchGuard } from './guards/auth.guard';
import { roleMatchGuard } from './guards/role.guard';
import { Forbidden } from './shared/forbidden/forbidden';
import { Empty } from './shared/empty/empty';
import { AuthService } from './contexts/auth';

const rootRedirectGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  if (!auth.isAuthenticated) {
    return router.parseUrl('/login');
  }

  return router.parseUrl(auth.getDefaultRouteByRole());
};

export const routes: Routes = [
  { path: '', pathMatch: 'full', canActivate: [rootRedirectGuard], component: Empty, data: { hideLayout: true } },
  { path: 'login', canMatch: [authMatchGuard], loadComponent: () => import('./pages/login/login').then(m => m.Login), data: { hideLayout: true } },
  { path: 'register', canMatch: [authMatchGuard], loadComponent: () => import('./pages/register/register').then(m => m.Register), data: { hideLayout: true } },
  { path: '403', component: Forbidden, data: { hideLayout: true } },
  { path: 'user', canMatch: [authMatchGuard, roleMatchGuard], loadChildren: () => import('./pages/client/client.routes').then(m => m.CLIENT_ROUTES), data: { roles: ['client'] } },
  { path: 'trainer', canMatch: [authMatchGuard, roleMatchGuard], loadChildren: () => import('./pages/trainer/trainer.routes').then(m => m.TRAINER_ROUTES), data: { roles: ['trainer'] } },
  { path: 'admin', canMatch: [authMatchGuard, roleMatchGuard], loadChildren: () => import('./pages/admin/admin.routes').then(m => m.ADMIN_ROUTES), data: { roles: ['admin'] } },
  { path: '**', component: NotFound, data: { hideLayout: true } }
];
