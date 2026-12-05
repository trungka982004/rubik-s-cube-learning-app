import type { GuestLessonProgressItem } from '@/lib/guest-sync';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuthRefresh?: boolean;
}

let refreshInFlight: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.ok;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

const AUTH_NO_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

function shouldAttemptRefresh(path: string, skipAuthRefresh?: boolean): boolean {
  if (skipAuthRefresh) return false;
  return !AUTH_NO_REFRESH_PATHS.some((prefix) => path.startsWith(prefix));
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let message = `Yêu cầu thất bại (${response.status})`;
  let details: unknown;

  try {
    const data = (await response.json()) as {
      message?: string | string[];
      error?: string;
      errors?: unknown;
    };
    details = data;
    if (Array.isArray(data.message) && data.message.length > 0) {
      message = data.message.join(', ');
    } else if (typeof data.message === 'string' && data.message.trim().length > 0) {
      message = data.message;
    } else if (typeof data.error === 'string' && data.error.trim().length > 0) {
      message = data.error;
    }
  } catch {
    // Non-JSON response body
  }

  return new ApiError(response.status, message, details);
}

async function request<T>(path: string, options: RequestOptions = {}, isRetry = false): Promise<T> {
  const { body, headers, skipAuthRefresh, ...rest } = options;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const fetchHeaders = new Headers(headers);
  if (body !== undefined && !fetchHeaders.has('Content-Type')) {
    fetchHeaders.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${normalizedPath}`, {
    ...rest,
    credentials: 'include',
    headers: fetchHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (
    response.status === 401 &&
    !isRetry &&
    shouldAttemptRefresh(normalizedPath, skipAuthRefresh)
  ) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return request<T>(normalizedPath, options, true);
    }
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};

export type { GuestLessonProgressItem };
