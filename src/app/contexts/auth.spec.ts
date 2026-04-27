import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { AuthService } from './auth';
import { ApiError, apiClient } from '../api/client';
import '../../test/setup-tests';

describe('AuthService', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [AuthService],
    });
  });

  it('init should restore profile when token exists', async () => {
    localStorage.setItem('token', 'token-123');
    const service = TestBed.inject(AuthService);
    vi.spyOn(apiClient, 'get').mockResolvedValue({
      id: '42',
      email: 'admin@mail.com',
      displayName: 'Admin User',
      role: 'Admin',
    });

    await service.init();

    expect(service.isAuthenticated).toBe(true);
    expect(service.user).toEqual({
      id: '42',
      email: 'admin@mail.com',
      displayName: 'Admin User',
    });
    expect(service.role).toBe('admin');
  });

  it('init without token should not call auth me and should keep user logged out', async () => {
    const service = TestBed.inject(AuthService);
    const getSpy = vi.spyOn(apiClient, 'get');

    await service.init();

    expect(getSpy).not.toHaveBeenCalled();
    expect(service.isAuthenticated).toBe(false);
    expect(service.user).toBeNull();
    expect(service.role).toBeNull();
  });

  it('login should save token and initialize user profile', async () => {
    const service = TestBed.inject(AuthService);

    const postSpy = vi.spyOn(apiClient, 'post')
      .mockResolvedValue({ access_token: 'jwt-token' });
    const getSpy = vi.spyOn(apiClient, 'get')
      .mockResolvedValue({
        id: '7',
        email: 'client@mail.com',
        displayName: 'Client Name',
        role: 'client',
      });

    await service.login('client@mail.com', 'secret123');

    expect(postSpy).toHaveBeenCalledWith('/auth/login', {
      login: 'client@mail.com',
      password: 'secret123',
    });
    expect(getSpy).toHaveBeenCalledWith('/auth/me');
    expect(localStorage.getItem('token')).toBe('jwt-token');
    expect(service.isAuthenticated).toBe(true);
    expect(service.role).toBe('client');
  });

  it('register should use returned token when backend returns it', async () => {
    const service = TestBed.inject(AuthService);

    const postSpy = vi.spyOn(apiClient, 'post')
      .mockResolvedValue({ ok: true, access_token: 'register-token' });
    vi.spyOn(apiClient, 'get').mockResolvedValue({
      id: '99',
      email: 'new@mail.com',
      displayName: 'New User',
      role: 'client',
    });

    await service.register({
      first_name: 'New',
      last_name: 'User',
      login: 'new@mail.com',
      phone: '+79001234567',
      password: 'password123',
    });

    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('token')).toBe('register-token');
    expect(service.user?.email).toBe('new@mail.com');
  });

  it('register should fallback to login when backend does not return token', async () => {
    const service = TestBed.inject(AuthService);

    const postSpy = vi.spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ access_token: 'from-login-token' });

    vi.spyOn(apiClient, 'get').mockResolvedValue({
      id: '100',
      email: 'fallback@mail.com',
      displayName: 'Fallback User',
      role: 'client',
    });

    await service.register({
      first_name: 'Fallback',
      last_name: 'User',
      login: 'fallback@mail.com',
      phone: '+79001234567',
      password: 'password123',
    });

    expect(postSpy).toHaveBeenCalledTimes(2);
    expect(postSpy).toHaveBeenNthCalledWith(2, '/auth/login', {
      login: 'fallback@mail.com',
      password: 'password123',
    });
    expect(service.isAuthenticated).toBe(true);
  });

  it('init should logout on 401 from auth me', async () => {
    localStorage.setItem('token', 'expired-token');
    const service = TestBed.inject(AuthService);

    vi.spyOn(apiClient, 'get').mockRejectedValue(
      new ApiError(401, 'Unauthorized'),
    );

    await service.init();

    expect(service.isAuthenticated).toBe(false);
    expect(service.user).toBeNull();
    expect(service.role).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('logout should clear token and profile', () => {
    localStorage.setItem('token', 'some-token');
    localStorage.setItem('auth_user', JSON.stringify({
      id: '1',
      email: 'user@mail.com',
      displayName: 'User',
    }));
    localStorage.setItem('auth_role', 'client');

    const service = TestBed.inject(AuthService);

    service.logout();

    expect(service.isAuthenticated).toBe(false);
    expect(service.user).toBeNull();
    expect(service.role).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
