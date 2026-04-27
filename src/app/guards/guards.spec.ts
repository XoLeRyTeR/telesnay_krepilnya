import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Route, Router, UrlSegment } from '@angular/router';
import { vi } from 'vitest';

import { AuthService } from '../contexts/auth';
import { authMatchGuard } from './auth.guard';
import { roleMatchGuard } from './role.guard';
import '../../test/setup-tests';

describe('Route guards', () => {
  const createContext = (auth: Partial<AuthService>) => {
    const routerMock = {
      parseUrl: vi.fn((url: string) => ({ redirectTo: url })),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: routerMock },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    return { routerMock };
  };

  it('should redirect unauthenticated user from protected route to login', () => {
    const { routerMock } = createContext({ isAuthenticated: false });

    const result = TestBed.runInInjectionContext(() =>
      authMatchGuard({ path: 'user' } as Route, [] as UrlSegment[]),
    );

    expect(routerMock.parseUrl).toHaveBeenCalledWith('/login');
    expect(result).toEqual({ redirectTo: '/login' });
  });

  it('should allow authenticated user on protected route', () => {
    createContext({ isAuthenticated: true });

    const result = TestBed.runInInjectionContext(() =>
      authMatchGuard({ path: 'user' } as Route, [] as UrlSegment[]),
    );

    expect(result).toBe(true);
  });

  it('should keep public route available when user is not authenticated', () => {
    createContext({ isAuthenticated: false });

    const result = TestBed.runInInjectionContext(() =>
      authMatchGuard({ path: 'login' } as Route, [] as UrlSegment[]),
    );

    expect(result).toBe(true);
  });

  it('should redirect authenticated user away from login to default route', () => {
    const { routerMock } = createContext({
      isAuthenticated: true,
      getDefaultRouteByRole: () => '/admin/main',
    });

    const result = TestBed.runInInjectionContext(() =>
      authMatchGuard({ path: 'login' } as Route, [] as UrlSegment[]),
    );

    expect(routerMock.parseUrl).toHaveBeenCalledWith('/admin/main');
    expect(result).toEqual({ redirectTo: '/admin/main' });
  });

  it('should deny route when user role is not allowed', () => {
    const { routerMock } = createContext({ role: 'client' });

    const result = TestBed.runInInjectionContext(() =>
      roleMatchGuard({ data: { roles: ['admin'] } } as Route, [] as UrlSegment[]),
    );

    expect(routerMock.parseUrl).toHaveBeenCalledWith('/403');
    expect(result).toEqual({ redirectTo: '/403' });
  });

  it('should allow route when user role is allowed', () => {
    createContext({ role: 'admin' });

    const result = TestBed.runInInjectionContext(() =>
      roleMatchGuard({ data: { roles: ['admin'] } } as Route, [] as UrlSegment[]),
    );

    expect(result).toBe(true);
  });
});
