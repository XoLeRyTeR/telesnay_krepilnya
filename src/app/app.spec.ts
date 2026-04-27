import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { vi } from 'vitest';

import { App } from './app';
import { AuthService } from './contexts/auth';
import { icons } from './icons-provider';
import { SIDEBAR_MENU_ADMIN, SIDEBAR_MENU_USER } from './models/SiderbarItems';
import '../test/setup-tests';

describe('App', () => {
  const authMock = {
    user: { displayName: 'Тестовый пользователь' },
    logout: vi.fn(),
  };

  beforeEach(() => {
    authMock.logout.mockClear();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        provideNzIcons(icons),
        { provide: AuthService, useValue: authMock },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should show user navigation for /user route', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    (app as unknown as { updateSidebarByUrl: (url: string) => void }).updateSidebarByUrl('/user/main');

    expect(app.menuItems).toEqual(SIDEBAR_MENU_USER);
    expect(app.menuItems.some((item) => item.link === '/admin/users')).toBe(false);
  });

  it('should show admin navigation for /admin route', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    (app as unknown as { updateSidebarByUrl: (url: string) => void }).updateSidebarByUrl('/admin/main');

    expect(app.menuItems).toEqual(SIDEBAR_MENU_ADMIN);
    expect(app.menuItems.some((item) => item.link === '/admin/users')).toBe(true);
    expect(app.menuItems.some((item) => item.link === '/user/trainers')).toBe(false);
  });

  it('should logout and navigate to login', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    await app.logout();

    expect(authMock.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});
