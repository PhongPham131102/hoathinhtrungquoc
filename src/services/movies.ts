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

export interface MovieEntity {
  _id: string;
  title: string;
  slug: string;
  film_description: string;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  image: ImageEntity;
  origin_name: string;
  year: number;
  type: string;
  status: string;
  rating?:any;
  quality: string;
  description: string;
  current_episode?: number;
  total_episode?: number;
  category: CategoryEntity[];
  featuredImage?: ImageEntity;
  actors: string[];
  directors: string[];
  movieData?: any;
  movieType: "single" | "series";
  movieStatus: "ongoing" | "complete";
}

export interface ServerEntity {
  serverName: string;
  status: string;
  linkM3u8: string;
}

export interface EpisodeEntity {
  title: string;
  fileName: string;
  episode: string;
  servers: ServerEntity[];
}

export interface MoviePartEntity {
  slug: string;
  title: string;
  partNumber: number;
}

export interface RatingEntity {
  rating: number;
  count: number;
}

export interface CountryEntity {
  name: string;
  url: string;
}

export interface MovieDetailEntity {
  _id: string;
  name: string;
  year: number;
  status: string;
  type: string;
  country: CountryEntity[];
  category: CategoryEntity[];
  actors: string[];
  directors: string[];
  quality: string;
  origin_name: string;
  episodes: EpisodeEntity[];
  title: string;
  slug: string;
  description: string;
  thumbnail: ImageEntity;
  canonicalUrl: string;
  pageDescription: string;
  pageTitle: string;
  mainKeyword: string;
  rating: RatingEntity;
  content: string;
  airingDays?: string[];
  createdAt?: string;
  updatedAt?: string;
  publishDate?: string;
  movieType: "single" | "series";
  movieStatus: "ongoing" | "complete";
  parts?: MoviePartEntity[];
}

export interface MovieDetailResponse {
  statusCode: number;
  message: string;
  data: MovieDetailEntity;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface MoviesResponse {
  statusCode: number;
  message: string;
  data: {
    movies: MovieEntity[];
    title: string;
    pagination: PaginationInfo;
    categorySeo?: {
      name?: string;
      keyword?: string;
      seoTitle?: string;
      seoDescription?: string;
      canonicalUrl?: string;
    };
  };
}

export interface GetMoviesParams {
  page?: number;
  limit?: number;
  search?: string;
  movieCategory?: string;
  year?: string;
  movieType?: "single" | "series";
  movieStatus?: "ongoing" | "complete";
  quality?: string;
  airingDay?: string;
  sortBy?: "newest" | "oldest" | "most_viewed" | "title_asc" | "title_desc";
}

export class MoviesService {
  async getPublicMovies(params: GetMoviesParams = {}): Promise<MoviesResponse> {
    try {
      const queryParams = new URLSearchParams();

      // Add parameters to query string
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          queryParams.append(key, value.toString());
        }
      });

      const queryString = queryParams.toString();
      const url = queryString
        ? `/articles/public/movies?${queryString}`
        : "/articles/public/movies";

      const response = await apiClient.get(url);
      return response as unknown as MoviesResponse;
    } catch (error) {
      console.error("Error fetching public movies:", error);
      throw error;
    }
  }

  async getMovieBySlug(slug: string): Promise<MovieEntity> {
    try {
      const response = await apiClient.get(`/articles/public/movies/${slug}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error fetching movie by slug ${slug}:`, error);
      throw error;
    }
  }

  async getMovieDetail(slug: string): Promise<MovieDetailEntity> {
    try {
      const response = await apiClient.get(`/articles/movie/${slug}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching movie detail for slug ${slug}:`, error);
      throw error;
    }
  }

  async searchMovies(
    query: string,
    params: Omit<GetMoviesParams, "search"> = {},
  ): Promise<MoviesResponse> {
    return this.getPublicMovies({ ...params, search: query });
  }

  async getMoviesByCategory(
    category: string,
    params: Omit<GetMoviesParams, "movieCategory"> = {},
  ): Promise<MoviesResponse> {
    return this.getPublicMovies({ ...params, movieCategory: category });
  }

  async getNewestMovies(limit: number = 12): Promise<MoviesResponse> {
    return this.getPublicMovies({
      limit,
      sortBy: "newest",
    });
  }

  async getMostViewedMovies(limit: number = 12): Promise<MoviesResponse> {
    return this.getPublicMovies({
      limit,
      sortBy: "most_viewed",
    });
  }

  async rateMovie(
    movieId: string,
    stars: number,
  ): Promise<{
    message: string;
    data: {
      _id: string;
      movie: string;
      stars: number;
      createdAt: string;
      updatedAt: string;
    };
  }> {
    try {
      const response = await apiClient.post("/rating/rate-movie", {
        movie: movieId,
        stars: parseFloat(stars.toFixed(1)),
      });
      return response.data;
    } catch (error) {
      console.error(`Error rating movie ${movieId}:`, error);
      throw error;
    }
  }

  async getMovieRating(
    movieId: string,
  ): Promise<{ rating: number; count: number }> {
    try {
      const response = await apiClient.get(`/rating/movie/${movieId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching movie rating ${movieId}:`, error);
      throw error;
    }
  }

  async createComment(
    movieId: string,
    authorName: string,
    content: string,
    authorEmail?: string,
    rating?: number,
  ): Promise<{
    message: string;
    data: {
      _id: string;
      movie: string;
      authorName: string;
      authorEmail: string;
      content: string;
      status: string;
      createdAt: string;
      updatedAt: string;
    };
  }> {
    try {
      const response = await apiClient.post("/comments", {
        movie: movieId,
        authorName,
        content,
        authorEmail: authorEmail || "",
        rating,
      });
      return response.data;
    } catch (error) {
      console.error(`Error creating comment for movie ${movieId}:`, error);
      throw error;
    }
  }

  async getMovieComments(
    movieId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: Array<{
      _id: string;
      authorName: string;
      authorEmail: string;
      content: string;
      status: string;
      rating?: number;
      createdAt: string;
      updatedAt: string;
    }>;
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const response = await apiClient.get(
        `/comments/movie?movie=${movieId}&page=${page}&limit=${limit}`,
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching comments for movie ${movieId}:`, error);
      throw error;
    }
  }
  async getSimilarMovies(slug: string, limit: number = 7): Promise<{
    status: number;
    data: {
      article: MovieDetailEntity;
      similarMovies: MovieEntity[];
    };
  }> {
    try {
      const response = await apiClient.get(`/articles/movie/${slug}/with-similar?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching similar movies for slug ${slug}:`, error);
      throw error;
    }
  }
}

export const moviesService = new MoviesService();
