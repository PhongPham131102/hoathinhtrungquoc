import { apiClient } from "@/lib/api";

export interface SearchSuggestion {
  _id: string;
  title: string;
  slug: string;
  image: {
    url: string;
    alt: string;
  };
  origin_name: string;
  year: number;
  type: string;
  category: Array<{
    name: string;
    url: string;
  }>;
}

export interface SearchSuggestionsResponse {
  statusCode: number;
  message: string;
  data: {
    movies: SearchSuggestion[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export class SearchService {
  async getSearchSuggestions(
    query: string,
    limit: number = 5,
  ): Promise<SearchSuggestionsResponse> {
    try {
      // Sử dụng API movies với search parameter để lấy suggestions
      const response = await apiClient.get(
        `/articles/public/movies?search=${encodeURIComponent(query)}&limit=${limit}&sortBy=newest`,
      );
      return response as unknown as SearchSuggestionsResponse; // API client đã return response.data rồi
    } catch (error) {
      console.error("Error fetching search suggestions:", error);
      throw error;
    }
  }

  async searchMovies(
    query: string,
    params: {
      page?: number;
      limit?: number;
      type?: "single" | "series";
      movieStatus?: "ongoing" | "complete";
      movieCategory?: string;
      sortBy?: "newest" | "oldest" | "most_viewed" | "title_asc" | "title_desc";
    } = {},
  ): Promise<any> {
    try {
      const searchParams = {
        search: query,
        ...params,
      };

      const queryString = new URLSearchParams();
      Object.entries(searchParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          queryString.append(key, value.toString());
        }
      });

      const url = queryString.toString()
        ? `/articles/public/movies?${queryString.toString()}`
        : "/articles/public/movies";
      const response = await apiClient.get(url);
      return response; // API client đã return response.data rồi
    } catch (error) {
      console.error("Error searching movies:", error);
      throw error;
    }
  }
}

export const searchService = new SearchService();
