/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosInstance } from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.hoathinhtrungquoc.top/api/v1";

export class ApiClient {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 30000, // 30 seconds
    });

    // Request interceptor: append timestamp only for non-cacheable requests
    this.axiosInstance.interceptors.request.use((config) => {
      const isCacheableGet =
        config.method?.toLowerCase() === "get" &&
        typeof config.url === "string" &&
        (config.url.startsWith("/blog-posts/public") ||
          config.url.startsWith("/blog-posts/category/") ||
          config.url.startsWith("/blog-posts/public/slug/"));

      if (!isCacheableGet) {
        const params = (config.params || {}) as Record<string, unknown>;
        (params as any).t = Date.now();
        config.params = params;
      }

      return config;
    });

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => response.data,
      (error) => {
        const status = error?.response?.status;
        if (typeof window !== "undefined" && status === 404) {
          // Redirect ngay sang trang 404 và chặn luồng Promise để không hiển thị modal lỗi
          window.location.replace("/404");
          return new Promise(() => {});
        }
        console.error("API request failed:", error);
        throw error;
      },
    );
  }

  async get(endpoint: string, params?: Record<string, any>) {
    return this.axiosInstance.get(endpoint, { params });
  }

  async post(endpoint: string, data?: any) {
    return this.axiosInstance.post(endpoint, data);
  }

  async put(endpoint: string, data?: any) {
    return this.axiosInstance.put(endpoint, data);
  }

  async delete(endpoint: string) {
    return this.axiosInstance.delete(endpoint);
  }

  async patch(endpoint: string, data?: any) {
    return this.axiosInstance.patch(endpoint, data);
  }
}

export const apiClient = new ApiClient();
