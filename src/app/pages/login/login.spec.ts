import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { vi } from 'vitest';

import { Login } from './login';
import { AuthService } from '../../contexts/auth';
import { icons } from '../../icons-provider';
import '../../../test/setup-tests';
import { renderWithProviders } from '../../../test/render-with-providers';

describe('Login', () => {
  const authMock = {
    login: vi.fn().mockResolvedValue(undefined),
    getDefaultRouteByRole: vi.fn(() => '/user/main'),
    getAuthErrorMessage: vi.fn(() => 'Неверный логин или пароль'),
  };

  beforeEach(() => {
    authMock.login.mockClear();
    authMock.login.mockResolvedValue(undefined);
    authMock.getDefaultRouteByRole.mockClear();
    authMock.getDefaultRouteByRole.mockReturnValue('/user/main');
    authMock.getAuthErrorMessage.mockClear();
    authMock.getAuthErrorMessage.mockReturnValue('Неверный логин или пароль');
  });

  it('should render login form fields and submit button', async () => {
    const { nativeElement } = await renderWithProviders(Login, {
      providers: [
        provideRouter([]),
        provideNzIcons(icons),
        { provide: AuthService, useValue: authMock },
      ],
    });

    expect(nativeElement.querySelector('input[formControlName="login"]')).toBeTruthy();
    expect(nativeElement.querySelector('input[formControlName="password"]')).toBeTruthy();
    expect(nativeElement.textContent).toContain('Войти');
  });

  it('should submit normalized credentials and navigate on success', async () => {
    const { component } = await renderWithProviders(Login, {
      providers: [
        provideRouter([]),
        provideNzIcons(icons),
        { provide: AuthService, useValue: authMock },
      ],
    });
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.form.setValue({
      login: 'USER@MAIL.COM',
      password: 'password123',
    });

    await component.submit();

    expect(authMock.login).toHaveBeenCalledWith('user@mail.com', 'password123');
    expect(navigateSpy).toHaveBeenCalledWith(['/user/main']);
  });

  it('should show error message and clear password on submit failure', async () => {
    authMock.login.mockRejectedValueOnce(new Error('Unauthorized'));

    const { component, fixture, nativeElement } = await renderWithProviders(Login, {
      providers: [
        provideRouter([]),
        provideNzIcons(icons),
        { provide: AuthService, useValue: authMock },
      ],
    });

    component.form.setValue({
      login: 'user@mail.com',
      password: 'wrong-password',
    });

    await component.submit();
    fixture.detectChanges();

    expect(component.form.controls.password.value).toBeNull();
    expect(component.errorMessage()).toBe('Неверный логин или пароль');
    expect(nativeElement.textContent).toContain('Неверный логин или пароль');
  });
});
