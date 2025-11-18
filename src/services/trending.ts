import { apiClient } from "@/lib/api";

// Image entity
export interface ImageEntity {
  url: string;
  alt: string;
  caption?: string;
  title: string;
}

// Category entity
export interface CategoryEntity {
  name: string;
  url: string;
}

// Trending movie entity từ API
export interface TrendingMovieEntity {
  _id: string;
  title: string;
  slug: string;
  film_description: string;
  image: ImageEntity;
  origin_name: string;
  year: number;
  type: string;
  status: string;
  quality: string;
  description: string;
  category: CategoryEntity[];
  actors: any[];
  directors: any[];
  rating?: {
    average: number;
    count: number;
  };
  createdAt: string;
  updatedAt: string;
}

// Response structure
export interface TrendingMoviesResponse {
  statusCode: number;
  message: string;
  data: {
    status: string;
    message: string;
    data: TrendingMovieEntity[];
  };
}

export class TrendingService {
  /**
   * Lấy tất cả phim thịnh hành
   */
  async getAllTrendingMovies(): Promise<TrendingMoviesResponse> {
    try {
      const response = (await apiClient.get("/trending-movies/all")) as any;
      return response as TrendingMoviesResponse;
    } catch (error) {
      console.error("Error fetching trending movies:", error);
      throw error;
    }
  }

  /**
   * Lấy phim thịnh hành theo loại (day/week/month)
   */
  async getTrendingMoviesByType(
    type: "day" | "week" | "month",
  ): Promise<TrendingMoviesResponse> {
    try {
      const response = (await apiClient.get(`/trending-movies/${type}`)) as any;
      return response as TrendingMoviesResponse;
    } catch (error) {
      console.error(`Error fetching trending movies by ${type}:`, error);
      throw error;
    }
  }
}

export const trendingService = new TrendingService();
