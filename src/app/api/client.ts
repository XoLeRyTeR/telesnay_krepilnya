const BASE_URL = 'http://localhost:8000';

interface ProblemDetails {
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string[] | string>;
}

export class ApiError extends Error {
  public readonly details?: ProblemDetails;
  public readonly fieldErrors: string[];

  constructor(
    public readonly status: number,
    message: string,
    details?: ProblemDetails,
  ) {
    super(message);
    this.name = 'ApiError';
    this.details = details;
    this.fieldErrors = normalizeFieldErrors(details?.errors);
  }
}

function normalizeFieldErrors(
  errors?: Record<string, string[] | string>
): string[] {
  if (!errors) {
    return [];
  }

  return Object.entries(errors).flatMap(([field, value]) => {
    if (Array.isArray(value)) {
      return value.map((as) => `${field}: ${as}`);
    }

    return [`${field}: ${value}`];
  });
}

function resolveErrorMessage(status: number, details?: ProblemDetails): string {
  if (!details) {
    return `HTTP ${status}`;
  }

  if (details.detail) {
    return details.detail;
  }

  if (details.title) {
    return details.title;
  }

  const fieldErrors = normalizeFieldErrors(details.errors);
  if (fieldErrors.length > 0) {
    return fieldErrors.join('; ');
  }

  return `HTTP ${status}`;
}

async function parseProblemDetails(response: Response): Promise<ProblemDetails | undefined> {
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (!contentType.includes('json')) {
    return undefined;
  }

  try {
    return await response.json() as ProblemDetails;
  } catch {
    return undefined;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');

  const headers: Record<string, string> = {
    'Accept': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!response.ok) {
    const problem = await parseProblemDetails(response);
    throw new ApiError(response.status, resolveErrorMessage(response.status, problem), problem);
  }

  if (response.status === 204) return undefined as T;

  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (!contentType.includes('json')) {
    return undefined as T;
  }
  
  return response.json() as Promise<T>;
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
