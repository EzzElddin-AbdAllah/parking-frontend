import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { API_BASE_URL } from '@/types';

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: unknown;
}

export class ApiError extends Error {
  public status?: number;
  public code?: string;
  public details?: unknown;

  constructor(message: string, status?: number, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const apiError = this.handleError(error);

        if (error.response?.status === 401) {
          this.clearAuthToken();
          if (typeof window !== 'undefined' && !error.config?.url?.includes('/auth/login')) {
            window.location.href = '/login';
          }
        }

        return Promise.reject(apiError);
      }
    );
  }

  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;

    try {
      const authStore = localStorage.getItem('auth-store');
      if (authStore) {
        const parsed = JSON.parse(authStore);
        if (parsed.state && parsed.state.token) {
          return parsed.state.token;
        }
      }
    } catch (error) {
    }

    return localStorage.getItem('auth_token');
  }

  private clearAuthToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth-store');
  }

  private handleError(error: AxiosError): ApiError {
    if (!error.response) {
      return new ApiError(
        'Network error. Please check your internet connection and try again.',
        0,
        'NETWORK_ERROR'
      );
    }

    const { status, data } = error.response;
    let message = 'An unexpected error occurred. Please try again.';
    let code = 'UNKNOWN_ERROR';

    switch (status) {
      case 400:
        message = 'Bad request. Please check your input and try again.';
        code = 'BAD_REQUEST';
        break;
      case 401:
        message = 'Authentication required. Please log in again.';
        code = 'UNAUTHORIZED';
        break;
      case 403:
        message = 'Access denied. You do not have permission to perform this action.';
        code = 'FORBIDDEN';
        break;
      case 404:
        message = 'The requested resource was not found.';
        code = 'NOT_FOUND';
        break;
      case 409:
        message = 'Conflict. The resource already exists or is in use.';
        code = 'CONFLICT';
        break;
      case 422:
        message = 'Validation error. Please check your input.';
        code = 'VALIDATION_ERROR';
        break;
      case 429:
        message = 'Too many requests. Please wait a moment and try again.';
        code = 'RATE_LIMITED';
        break;
      case 500:
        message = 'Internal server error. Please try again later.';
        code = 'SERVER_ERROR';
        break;
      case 502:
      case 503:
      case 504:
        message = 'Service temporarily unavailable. Please try again later.';
        code = 'SERVICE_UNAVAILABLE';
        break;
    }

    if (data && typeof data === 'object') {
      const responseData = data as any;
      if (responseData.message) {
        message = responseData.message;
      } else if (responseData.error) {
        message = responseData.error;
      }
    }

    return new ApiError(message, status, code, data);
  }

  public setAuthToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('auth_token', token);
  }

  public clearAuth(): void {
    this.clearAuthToken();
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url, config);
    return response.data;
  }
}

export const apiClient = new ApiClient();
