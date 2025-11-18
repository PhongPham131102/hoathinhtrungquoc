import { apiClient } from "@/lib/api";

export interface CategoryDetails {
  name?: string;
  slug?: string;
  description?: string;
  keyword?: string;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
}

export interface MenuItem {
  type: "category" | "page";
  id: string;
  label: string;
  children: MenuItem[];
  categoryDetails?: CategoryDetails;
}

export interface MenuResponse {
  _id: string;
  menuTree: MenuItem[];
  createdAt: string;
  updatedAt: string;
}

export class MenusService {
  async getMenuTree() {
    try {
      return await apiClient.get("/menus");
    } catch (error) {
      console.error("Error fetching menu tree:", error);
      throw error;
    }
  }

  async getMenuTreeWithDetails() {
    try {
      return await apiClient.get("/menus");
    } catch (error) {
      console.error("Error fetching menu tree with details:", error);
      throw error;
    }
  }
}

export const menusService = new MenusService();
