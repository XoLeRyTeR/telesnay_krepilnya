import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { apiClient, ApiError } from '../api/client';
import {
  LoginResponse,
  MeResponse,
  RegisterRequest,
  RegisterResponse,
  User,
  UserRole,
} from '../models/auth.types';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly USER_STORAGE_KEY = 'auth_user';
  private readonly ROLE_STORAGE_KEY = 'auth_role';

  user: User | null = null;
  role: UserRole = null;
  token: string | null = null;


  constructor() {
    this.token = this.storage?.getItem('token') ?? null;
    this.user = this.readStoredUser();
    this.role = this.readStoredRole();
  }

  private get storage(): Storage | null {
    return localStorage;
  }

  get isAuthenticated(): boolean {
    return Boolean(this.user);
  }

  private readStoredRole(): UserRole {
    return (this.storage?.getItem(this.ROLE_STORAGE_KEY) as UserRole) ?? null;
  }

  private readStoredUser(): User | null {
    const raw = this.storage?.getItem(this.USER_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  private setProfile(user: User | null, role: UserRole): void {
    this.user = user;
    this.role = role;

    if (!this.storage) {
      return;
    }

    if (user) {
      this.storage.setItem(this.USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      this.storage.removeItem(this.USER_STORAGE_KEY);
    }

    if (role) {
      this.storage.setItem(this.ROLE_STORAGE_KEY, role);
    } else {
      this.storage.removeItem(this.ROLE_STORAGE_KEY);
    }
  }

  private setToken(token: string | null): void {
    this.token = token;

    if (!this.storage) {
      return;
    }

    if (token) {
      this.storage.setItem('token', token);
      return;
    }

    this.storage.removeItem('token');
  }

  private extractToken(response: LoginResponse | RegisterResponse): string | null {
    return response.access_token ?? null;
  }

  private normalizeRole(role: MeResponse['role']): UserRole {
    return (role.toLowerCase() as UserRole) ?? 'client';
  }

  async init(): Promise<void> {
    if (!this.token) {
      this.setProfile(null, null);
      return;
    }

    try {
      const me = await apiClient.get<MeResponse>('/auth/me');
      const user: User = {
        id: me.id,
        email: me.email,
        displayName: me.displayName,
      };
      const role = this.normalizeRole(me.role);
      this.setProfile(user, role);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        this.logout();
        return;
      }

      this.setProfile(null, null);
    }
  }

  async login(login: string, password: string): Promise<void> {
    const response = await apiClient.post<LoginResponse>('/auth/login', {
      login,
      password,
    });

    this.setToken(response.access_token);
    await this.init();
  }

  async register(payload: RegisterRequest): Promise<void> {
    const response = await apiClient.post<RegisterResponse>('/auth/register', payload);

    const token = this.extractToken(response);
    if (token) {
      this.setToken(token);
      await this.init();
      return;
    }

    await this.login(payload.login, payload.password);
  }

  logout(): void {
    this.setToken(null);
    this.setProfile(null, null);
  }

  getDefaultRouteByRole(): string {
    if (this.role === 'admin') {
      return '/admin/main';
    }

    if (this.role === 'trainer') {
      return '/trainer/main';
    }

    if (this.role === 'client') {
      return '/user/main';
    }

    if (this.token) {
      return '/user/main';
    }

    return '/login';
  }

  getAuthErrorMessage(error: unknown): string {
    if (error instanceof ApiError) {
      if (error.fieldErrors.length > 0) {
        return error.fieldErrors.join('; ');
      }

      return error.message;
    }

    if (error instanceof TypeError) {
      return 'Network error. Please try again later.';
    }

    return 'Unexpected error. Please try again.';
  }
}