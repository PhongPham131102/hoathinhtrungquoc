import { apiClient } from "@/lib/api";

export interface PageAuthor {
    _id: string;
    name: string;
    username: string;
    email: string;
}

export interface PageEntity {
    _id: string;
    title: string;
    content: string;
    slug: string;
    label: string;
    author: PageAuthor;
    pageTitle: string;
    pageDescription: string;
    canonicalUrl: string;
    keywords: string[];
    mainKeyword: string;
    status: string;
    visibility: string;
    publishDate: string | null;
    isDisplay: boolean;
    viewCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface PageResponse {
    status: string;
    data: PageEntity;
}

class PagesService {
    /**
     * Lấy trang theo slug
     */
    async getPageBySlug(slug: string): Promise<any> {
        try {
            const response = await apiClient.get(`/pages/slug/${slug}`);
            return response.data
        } catch (error: any) {
            console.error("Error fetching page by slug:", error);
            throw error;
        }
    }
}

export const pagesService = new PagesService();
