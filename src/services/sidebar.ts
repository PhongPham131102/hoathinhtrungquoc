/* eslint-disable @typescript-eslint/no-explicit-any */
import { apiClient } from "@/lib/api";

export interface ImageEntity {
  url: string;
  alt: string;
  caption?: string;
  title?: string;
}

export interface CategoryEntity {
  name: string;
  url: string;
}

export interface SidebarMovieEntity {
  _id: string;
  title: string;
  slug: string;
  film_description: string;
  createdAt: string;
  updatedAt: string;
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
}

export interface SidebarData {
  films_day: SidebarMovieEntity[];
  films_month: SidebarMovieEntity[];
  films_week: SidebarMovieEntity[];
  films_all: SidebarMovieEntity[];
  posts: any[];
  position: number;
  side: "left" | "right";
}

export interface SidebarResponse {
  statusCode: number;
  message: string;
  data: {
    data: SidebarData;
    message: string;
  };
}

export class SidebarService {
  async getPublicSidebar(): Promise<SidebarResponse> {
    try {
      const response = await apiClient.get("/sidebar/public");
      return response as unknown as SidebarResponse;
    } catch (error) {
      console.error("Error fetching sidebar data:", error);
      throw error;
    }
  }

  async getSidebarMoviesByPeriod(
    period: "day" | "month" | "week" | "all",
  ): Promise<SidebarMovieEntity[]> {
    try {
      const response = await this.getPublicSidebar();
      const data = response.data.data;

      switch (period) {
        case "day":
          return data.films_day || [];
        case "month":
          return data.films_month || [];
        case "week":
          return data.films_week || [];
        case "all":
          return data.films_all || [];
        default:
          return [];
      }
    } catch (error) {
      console.error(
        `Error fetching sidebar movies for period ${period}:`,
        error,
      );
      return [];
    }
  }

  async getSidebarPosts(): Promise<any[]> {
    try {
      const response = await this.getPublicSidebar();
      return response.data.data.posts || [];
    } catch (error) {
      console.error("Error fetching sidebar posts:", error);
      return [];
    }
  }

  async getSidebarPosition(): Promise<{
    position: number;
    side: "left" | "right";
  }> {
    try {
      const response = await this.getPublicSidebar();
      const position = response.data.data.position || 0;
      const side = response.data.data.side || "right";

      return { position, side };
    } catch (error) {
      console.error("Error fetching sidebar position:", error);
      return { position: 0, side: "right" };
    }
  }
}

export const sidebarService = new SidebarService();
