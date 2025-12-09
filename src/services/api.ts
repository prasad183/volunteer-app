/**
 * API service built on top of the shared axios instance.
 */

import type { AxiosRequestConfig } from 'axios';

import api, { persistToken, getApiBaseUrl } from '../config/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class ApiService {
  async setAuthToken(token: string | null): Promise<void> {
    await persistToken(token);
  }

  async removeAuthToken(): Promise<void> {
    await persistToken(null);
  }

  private async request<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await api.request<T>(config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      const fallbackMessage = error?.message || 'Network error. Please check your connection.';

      if (error?.response) {
        return {
          success: false,
          error:
            error.response.data?.message ||
            error.response.data?.error ||
            `Server error: ${error.response.status}`,
        };
      }

      if (error?.request) {
        return {
          success: false,
          error: `No response received from server at ${getApiBaseUrl()}. Ensure the backend is reachable on port 5000.`,
        };
      }

      return {
        success: false,
        error: fallbackMessage,
      };
    }
  }

  async get<T>(endpoint: string, config: AxiosRequestConfig = {}): Promise<ApiResponse<T>> {
    return this.request<T>({ ...config, method: 'GET', url: endpoint });
  }

  async post<T>(endpoint: string, body: any, config: AxiosRequestConfig = {}): Promise<ApiResponse<T>> {
    return this.request<T>({ ...config, method: 'POST', url: endpoint, data: body });
  }

  async put<T>(endpoint: string, body: any, config: AxiosRequestConfig = {}): Promise<ApiResponse<T>> {
    return this.request<T>({ ...config, method: 'PUT', url: endpoint, data: body });
  }

  async delete<T>(endpoint: string, config: AxiosRequestConfig = {}): Promise<ApiResponse<T>> {
    return this.request<T>({ ...config, method: 'DELETE', url: endpoint });
  }
}

export const apiService = new ApiService();
export default apiService;

