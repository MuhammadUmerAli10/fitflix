import { ApiError } from './errors';

interface FetchOptions extends RequestInit {
  requiresAuth?: boolean;
}

class ApiClient {
  private baseURL: string;
  private appContext: string | undefined;
  private accessToken: string | null = null;
  private onUnauthorized: (() => void) | null = null;
  private redirecting = false;
  private refreshPromise: Promise<boolean> | null = null;

  constructor(baseURL: string, appContext?: string) {
    this.baseURL = baseURL;
    this.appContext = appContext;
  }

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  setOnUnauthorized(callback: (() => void) | null) {
    this.onUnauthorized = callback;
  }

  private async request<T>(
    endpoint: string,
    options: FetchOptions = {},
    retryCount = 0,
  ): Promise<T> {
    const { requiresAuth = true, ...fetchOptions } = options;

    const headers = new Headers();
    headers.set('Content-Type', 'application/json');
    if (this.appContext) {
      headers.set('X-App-Context', this.appContext);
    }
    // Copy fetchOptions headers after, so per-request headers can override defaults (e.g. X-App-Context)
    if (fetchOptions.headers) {
      new Headers(fetchOptions.headers).forEach((value, key) => {
        headers.set(key, value);
      });
    }

    // Add auth header if token exists
    if (requiresAuth && this.accessToken) {
      headers.set('Authorization', `Bearer ${this.accessToken}`);
    }

    const url = `${this.baseURL}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers,
        credentials: 'include', // Include cookies
      });

      // Handle token refresh on 401
      if (response.status === 401 && requiresAuth) {
        // If already redirecting to login, don't attempt refresh
        if (this.redirecting) {
          throw new ApiError('UNAUTHORIZED', 'Unauthorized', 401);
        }
        // Prevent infinite retry loop — max 1 refresh attempt per request
        if (retryCount >= 1) {
          if (!this.redirecting) {
            this.redirecting = true;
            this.onUnauthorized?.();
          }
          throw new ApiError('UNAUTHORIZED', 'Unauthorized', 401);
        }
        const refreshed = await this.refreshToken();
        if (refreshed) {
          // Retry original request with new token
          return this.request<T>(endpoint, options, retryCount + 1);
        }
        // Refresh failed — notify listener and throw
        if (!this.redirecting) {
          this.redirecting = true;
          this.onUnauthorized?.();
        }
        throw new ApiError('UNAUTHORIZED', 'Unauthorized', 401);
      }

      return await this.handleResponse<T>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError('NETWORK_ERROR', 'Network request failed');
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new ApiError(
        errorData?.error?.code || 'UNKNOWN_ERROR',
        errorData?.error?.message || 'An error occurred',
        response.status
      );
    }

    const data = await response.json();
    return data.data; // Unwrap { success: true, data: {...} }
  }

  async tryRefresh(): Promise<boolean> {
    return this.refreshToken();
  }

  private async refreshToken(): Promise<boolean> {
    // Mutex: if a refresh is already in flight, piggyback on it
    if (this.refreshPromise) {
      return this.refreshPromise;
    }
    if (this.redirecting) {
      return false;
    }
    this.refreshPromise = this.doRefreshToken();
    try {
      return await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }

  private async doRefreshToken(): Promise<boolean> {
    try {
      const headers = new Headers();
      if (this.appContext) {
        headers.set('X-App-Context', this.appContext);
      }
      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers,
      });

      if (response.ok) {
        const { data } = await response.json();
        this.setAccessToken(data.accessToken);
        return true;
      }

      return false;
    } catch {
      return false;
    }
  }

  // HTTP methods
  async get<T>(endpoint: string, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T>(endpoint: string, body: unknown, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async put<T>(endpoint: string, body: unknown, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async patch<T>(endpoint: string, body: unknown, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  async delete<T>(endpoint: string, body?: unknown, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'DELETE',
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
  }
}

export const apiClient = new ApiClient(
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1',
  process.env.NEXT_PUBLIC_APP_CONTEXT,
);
