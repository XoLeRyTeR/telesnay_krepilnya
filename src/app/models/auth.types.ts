export type UserRole = 'client' | 'trainer' | 'admin' | null;

export interface User {
  id: string;
  email: string;
  displayName: string;
}

export interface LoginResponse {
  access_token: string;
}

export interface RegisterResponse {
  ok: boolean;
  access_token?: string;
}

export interface RegisterRequest {
  first_name: string;
  last_name: string;
  login: string;
  password: string;
  phone: string;
}

export interface MeResponse {
  id: string;
  email: string;
  displayName: string;
  role: 'client' | 'trainer' | 'admin' | 'Student' | 'Operator' | 'Admin';
}