/* eslint-disable @typescript-eslint/no-explicit-any */
import { apiClient } from "@/lib/api";

// Image entity từ API
export interface ImageEntity {
  _id: string;
  title: string;
  alt: string;
  caption?: string;
  path: string;
  url: string;
  linkImage?: string;
  rel?: string;
  target?: string;
  width?: number;
  height?: number;
  size?: number;
  mimetype?: string;
}

// Header entity từ API
export interface HeaderEntity {
  _id: string;
  title: string;
  title_seo: string;
  description_meta: string;
  logo: ImageEntity | null;
  favicon: ImageEntity | null;
  script?: string;
  createdAt: string;
  updatedAt: string;
}

// Footer entity từ API
export interface FooterEntity {
  _id: string;
  column1: string;
  column2: string;
  column3: string;
  column4: string;
  createdAt: string;
  updatedAt: string;
}

export interface LayoutResponse<T> {
  status: string;
  message: string;
  data: T;
}

export class LayoutService {
  /**
   * Lấy thông tin header (logo, favicon, title, meta description, script)
   */
  async getHeader(): Promise<LayoutResponse<HeaderEntity>> {
    try {
      const response = (await apiClient.get("/layout-manager/header")) as any;

      // API trả về nested structure: response.data.data
      return response.data as LayoutResponse<HeaderEntity>;
    } catch (error) {
      console.error("Error fetching header:", error);
      throw error;
    }
  }

  /**
   * Lấy thông tin footer
   */
  async getFooter(): Promise<LayoutResponse<FooterEntity>> {
    try {
      const response = (await apiClient.get("/layout-manager/footer")) as any;

      // API trả về nested structure: response.data.data
      return response.data as LayoutResponse<FooterEntity>;
    } catch (error) {
      console.error("Error fetching footer:", error);
      throw error;
    }
  }

  /**
   * Get logo URL từ header data
   */
  getLogoUrl(header: HeaderEntity | null): string {
    if (!header || !header.logo) {
      return "/logo.webp"; // Fallback
    }
    return header.logo.url;
  }

  /**
   * Get favicon URL từ header data
   */
  getFaviconUrl(header: HeaderEntity | null): string {
    if (!header || !header.favicon) {
      return "/favicon.ico"; // Fallback
    }
    return header.favicon.url;
  }

  /**
   * Get title SEO từ header data
   */
  getTitleSEO(header: HeaderEntity | null): string {
    if (!header || !header.title_seo) {
      return "HoatHinh3D - Xem Phim Hoạt Hình 3D Trung Quốc"; // Fallback
    }
    return header.title_seo;
  }

  /**
   * Get meta description từ header data
   */
  getMetaDescription(header: HeaderEntity | null): string {
    if (!header || !header.description_meta) {
      return "Website xem phim hoạt hình 3D Trung Quốc chất lượng cao"; // Fallback
    }
    return header.description_meta;
  }
}

export const layoutService = new LayoutService();
