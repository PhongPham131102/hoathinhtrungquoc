import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";

export interface SeoData {
  name?: string;
  keyword?: string;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  // Cấu trúc dữ liệu thực tế từ API
  type?: string;
  _id?: string;
  slug?: string;
  description?: string;
  level?: number;
  parent?: any;
  seo?: {
    keyword?: string;
    seoTitle?: string;
    seoDescription?: string;
    canonicalUrl?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CheckSlugResponse {
  success: boolean;
  data?: SeoData;
  message?: string;
}

/**
 * Kiểm tra slug và lấy thông tin SEO từ backend
 * @param slug - Slug cần kiểm tra
 * @returns Promise<CheckSlugResponse>
 */
export async function checkSlugAndGetSEO(
  slug: string,
): Promise<CheckSlugResponse> {
  try {
    const response = await apiClient.get(`articles/public/check-slug/${slug}`);
    return {
      success: true,
      data: response?.data?.data as SeoData,
    };
  } catch (error) {
    console.error("Error checking slug:", error);
    return {
      success: false,
      message: "Không thể lấy thông tin SEO",
    };
  }
}

/**
 * Hook để sử dụng trong các component
 * @param slug - Slug cần kiểm tra
 * @returns Object chứa seoData, loading, error
 */
export function useSeoData(slug: string | undefined) {
  const [seoData, setSeoData] = useState<SeoData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    const fetchSeoData = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await checkSlugAndGetSEO(slug);
        if (response.success && response.data) {
          setSeoData(response.data);
        } else {
          setSeoData(null);
        }
      } catch (err) {
        setSeoData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchSeoData();
  }, [slug]);

  return { seoData, loading, error };
}
