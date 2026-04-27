import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../contexts/auth';

export const authMatchGuard: CanMatchFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  const path = route.path ?? '';

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const isPublicRoute = path === 'login' || path === 'register';
  if (isPublicRoute) {
    return auth.isAuthenticated ? router.parseUrl(auth.getDefaultRouteByRole()) : true;
  }

  if (!auth.isAuthenticated) {
    return router.parseUrl('/login');
  }

  return true;
};
