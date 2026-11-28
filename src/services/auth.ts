import { AUTH_ENDPOINTS } from '@/config/api';
import type { AuthResponse, AuthUser, RegisterPayload } from '@/types/auth';

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: Record<string, string[]>;

  constructor(
    message: string,
    status = 0,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

type RequestOptions = {
  method: 'GET' | 'POST';
  url: string;
  body?: Record<string, unknown>;
  token?: string | null;
};

async function request<T>({ method, url, body, token }: RequestOptions): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const raw = await response.text();
    let data: Record<string, unknown> = {};

    if (raw) {
      try {
        data = JSON.parse(raw) as Record<string, unknown>;
      } catch {
        throw new ApiError('El servidor devolvió una respuesta inesperada.', response.status);
      }
    }

    if (!response.ok) {
      const validationErrors = data.errors as Record<string, string[]> | undefined;
      const firstError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : undefined;
      const message =
        (typeof data.message === 'string' && data.message) ||
        firstError ||
        'No se pudo completar la solicitud. Inténtalo de nuevo.';

      throw new ApiError(message, response.status, validationErrors);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('El servidor tardó demasiado en responder. Inténtalo de nuevo.');
    }
    throw new ApiError(
      'No se pudo conectar con el servidor. Revisa tu conexión y la URL del backend.',
    );
  } finally {
    clearTimeout(timeout);
  }
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>({
    method: 'POST',
    url: AUTH_ENDPOINTS.login,
    body: { email, password, device_name: 'mandados-mobile' },
  });
}

export function register(payload: RegisterPayload): Promise<AuthResponse> {
  return request<AuthResponse>({
    method: 'POST',
    url: AUTH_ENDPOINTS.register,
    body: { ...payload, device_name: 'mandados-mobile' },
  });
}

export async function getCurrentUser(token: string): Promise<AuthUser> {
  const response = await request<{ user: AuthUser }>({
    method: 'GET',
    url: AUTH_ENDPOINTS.me,
    token,
  });
  return response.user;
}

export function logout(token: string): Promise<{ message: string }> {
  return request<{ message: string }>({
    method: 'POST',
    url: AUTH_ENDPOINTS.logout,
    token,
  });
}
