import { apiClient } from "@/lib/api";

export interface MovieEntity {
  _id: string;
  title: string;
  slug: string;
  film_description: string;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  image: {
    url: string;
    alt: string;
    caption: string;
    title: string;
  };
  origin_name: string;
  year: number;
  type: string;
  status: string;
  quality: string;
  description: string;
  current_episode?: number;
  total_episode?: number;
  category: Array<{
    name: string;
    url: string;
  }>;
  actors: any[];
  directors: any[];
}

export interface ScheduleResponse {
  statusCode: number;
  message: string;
  data: {
    [key: string]: MovieEntity[]; // "Thứ 2", "Thứ 3", etc.
  };
}

export class ScheduleService {
  async getSchedule(): Promise<ScheduleResponse> {
    try {
      const response = await apiClient.get("/articles/public/schedule");
      return response as unknown as ScheduleResponse;
    } catch (error) {
      console.error("Error fetching schedule:", error);
      throw error;
    }
  }

  async getMoviesByDay(day: string): Promise<MovieEntity[]> {
    try {
      const response = await this.getSchedule();
      return response.data[day] || [];
    } catch (error) {
      console.error(`Error fetching movies for ${day}:`, error);
      throw error;
    }
  }

  async getAllScheduleDays(): Promise<string[]> {
    try {
      const response = await this.getSchedule();
      return Object.keys(response.data);
    } catch (error) {
      console.error("Error fetching schedule days:", error);
      throw error;
    }
  }
}

export const scheduleService = new ScheduleService();
