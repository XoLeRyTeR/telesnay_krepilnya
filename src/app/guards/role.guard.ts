import { isPlatformBrowser } from '@angular/common';
import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanMatchFn,
  Router,
  RouterStateSnapshot,
  UrlTree
} from '@angular/router';
import { AuthService } from '../contexts/auth';
import { UserRole } from '../models/auth.types';



export const roleMatchGuard: CanMatchFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const allowedRoles = (route.data?.['roles'] as UserRole[] | undefined) ?? [];

  if (allowedRoles.length === 0) {
    return true;
  }

  console.log('[roleMatchGuard] auth.role:', auth.role, 'allowedRoles:', allowedRoles);
  if (!auth.role || !allowedRoles.includes(auth.role)) {
    return router.parseUrl('/403');
  }

  return true;
};
