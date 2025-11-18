import { apiClient } from "@/lib/api";

export interface BlogPostEntity {
  _id: string;
  title: string;
  slug: string;
  content?: string; // Có trong detail API
  author?: {
    _id: string;
    name: string;
    username?: string;
    email?: string;
  };
  category: Array<{
    _id: string;
    name: string;
    slug: string;
  }>;
  pageTitle: string;
  pageDescription: string;
  canonicalUrl: string;
  keywords?: string[];
  mainKeyword?: string;
  featuredImage: {
    _id: string;
    url: string;
    alt: string;
    title: string;
    caption?: string;
    width?: number;
    height?: number;
  };
  status?: "draft" | "published" | "archived";
  visibility?: "public" | "private";
  publishDate?: string | null;
  isDisplay?: boolean;
  viewCount: number;
  isDelete?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryEntity {
  _id: string;
  name: string;
  slug: string;
}

export interface BlogPostsResponse {
  status: number;
  data: {
    blogPosts: BlogPostEntity[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    category?: CategoryEntity;
  };
}

export interface BlogPostDetailResponse {
  status: number;
  data: BlogPostEntity;
}

export class NewsService {
  async getPublicBlogPosts(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<BlogPostsResponse> {
    try {
      const params: string[] = [];
      if (page) params.push(`page=${page}`);
      if (limit) params.push(`limit=${limit}`);
      if (search) params.push(`search=${encodeURIComponent(search)}`);
      const qs = params.length ? `?${params.join("&")}` : "";
      const response = await apiClient.get(`/blog-posts/public${qs}`);
      return response;
    } catch (error) {
      console.error("Error fetching public blog posts:", error);
      throw error;
    }
  }
  async getBlogPostsByCategorySlug(
    slug: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<BlogPostsResponse> {
    try {
      const response = await apiClient.get(
        `/blog-posts/category/${slug}?page=${page}&limit=${limit}`,
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching blog posts by category slug:", error);
      throw error;
    }
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPostDetailResponse> {
    try {
      const response = await apiClient.get(`/blog-posts/public/slug/${slug}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching blog post by slug:", error);
      throw error;
    }
  }
}

export const newsService = new NewsService();
