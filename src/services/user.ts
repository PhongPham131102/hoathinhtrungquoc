import { apiClient } from "@/lib/api";

export class UserService {
  async getWatchHistory(params?: any) {
    return apiClient.get("/user/watch-history", params);
  }
}

export const userService = new UserService();
