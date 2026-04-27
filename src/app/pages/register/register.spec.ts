import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { vi } from 'vitest';

import { Register } from './register';
import { AuthService } from '../../contexts/auth';
import { icons } from '../../icons-provider';
import '../../../test/setup-tests';
import { renderWithProviders } from '../../../test/render-with-providers';

describe('Register', () => {
  const authMock = {
    register: vi.fn().mockResolvedValue(undefined),
    getDefaultRouteByRole: vi.fn(() => '/user/main'),
    getAuthErrorMessage: vi.fn(() => 'Пользователь уже существует'),
  };

  beforeEach(() => {
    authMock.register.mockClear();
    authMock.register.mockResolvedValue(undefined);
    authMock.getDefaultRouteByRole.mockClear();
    authMock.getDefaultRouteByRole.mockReturnValue('/user/main');
    authMock.getAuthErrorMessage.mockClear();
    authMock.getAuthErrorMessage.mockReturnValue('Пользователь уже существует');
  });

  it('should render registration form fields', async () => {
    const { nativeElement } = await renderWithProviders(Register, {
      providers: [
        provideRouter([]),
        provideNzIcons(icons),
        { provide: AuthService, useValue: authMock },
      ],
    });

    expect(nativeElement.querySelector('input[formControlName="firstName"]')).toBeTruthy();
    expect(nativeElement.querySelector('input[formControlName="lastName"]')).toBeTruthy();
    expect(nativeElement.querySelector('input[formControlName="login"]')).toBeTruthy();
    expect(nativeElement.querySelector('input[formControlName="phone"]')).toBeTruthy();
    expect(nativeElement.querySelector('input[formControlName="password"]')).toBeTruthy();
    expect(nativeElement.querySelector('input[formControlName="confirmPassword"]')).toBeTruthy();
    expect(nativeElement.textContent).toContain('Зарегистрироваться');
  });

  it('should call register and navigate after successful registration', async () => {
    const { component } = await renderWithProviders(Register, {
      providers: [
        provideRouter([]),
        provideNzIcons(icons),
        { provide: AuthService, useValue: authMock },
      ],
    });
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.form.setValue({
      firstName: 'Иван',
      lastName: 'Иванов',
      login: 'USER@MAIL.COM',
      phone: '+79001234567',
      password: 'password123',
      confirmPassword: 'password123',
    });

    await component.submit();

    expect(authMock.register).toHaveBeenCalledWith({
      first_name: 'Иван',
      last_name: 'Иванов',
      login: 'user@mail.com',
      phone: '+79001234567',
      password: 'password123',
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/user/main']);
  });

  it('should render auth error when registration fails', async () => {
    authMock.register.mockRejectedValueOnce(new Error('Conflict'));

    const { component, fixture, nativeElement } = await renderWithProviders(Register, {
      providers: [
        provideRouter([]),
        provideNzIcons(icons),
        { provide: AuthService, useValue: authMock },
      ],
    });

    component.form.setValue({
      firstName: 'Иван',
      lastName: 'Иванов',
      login: 'user@mail.com',
      phone: '+79001234567',
      password: 'password123',
      confirmPassword: 'password123',
    });

    await component.submit();
    fixture.detectChanges();

    expect(component.errorMessage()).toBe('Пользователь уже существует');
    expect(nativeElement.textContent).toContain('Пользователь уже существует');
  });
});
