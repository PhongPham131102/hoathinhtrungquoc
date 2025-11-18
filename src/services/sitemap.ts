export interface SitemapUrl {
  path: string;
  priority: number;
  changefreq: string;
  lastmod?: string;
}

export interface SitemapIndex {
  sitemaps: Array<{
    loc: string;
    lastmod: string;
  }>;
}

class SitemapService {
  private baseUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://api.hoathinhtrungquoc.top";

  /**
   * Lấy sitemap index chính
   */
  async getSitemapIndex(): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/sitemap/sitemap.xml`, {
        method: "GET",
        headers: {
          Accept: "application/xml",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      console.error("Error fetching sitemap index:", error);
      throw error;
    }
  }

  /**
   * Lấy sitemap cho pages
   */
  async getPageSitemap(): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/sitemap/sitemap-page.xml`, {
        method: "GET",
        headers: {
          Accept: "application/xml",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      console.error("Error fetching page sitemap:", error);
      throw error;
    }
  }

  /**
   * Lấy sitemap cho movies
   */
  async getMovieSitemap(): Promise<string> {
    try {
      const response = await fetch(
        `${this.baseUrl}/sitemap/sitemap-movie.xml`,
        {
          method: "GET",
          headers: {
            Accept: "application/xml",
          },
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      console.error("Error fetching movie sitemap:", error);
      throw error;
    }
  }

  /**
   * Lấy sitemap cho episodes
   */
  async getEpisodeSitemap(): Promise<string> {
    try {
      const response = await fetch(
        `${this.baseUrl}/sitemap/sitemap-episode.xml`,
        {
          method: "GET",
          headers: {
            Accept: "application/xml",
          },
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      console.error("Error fetching episode sitemap:", error);
      throw error;
    }
  }

  /**
   * Lấy sitemap cho categories
   */
  async getCategorySitemap(): Promise<string> {
    try {
      const response = await fetch(
        `${this.baseUrl}/sitemap/sitemap-category.xml`,
        {
          method: "GET",
          headers: {
            Accept: "application/xml",
          },
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      console.error("Error fetching category sitemap:", error);
      throw error;
    }
  }

  /**
   * Lấy sitemap cho posts
   */
  async getPostSitemap(): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/sitemap/sitemap-post.xml`, {
        method: "GET",
        headers: {
          Accept: "application/xml",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      console.error("Error fetching post sitemap:", error);
      throw error;
    }
  }

  /**
   * Parse XML sitemap thành object
   */
  parseSitemapXml(xmlString: string): SitemapUrl[] {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, "text/xml");
    const urls: SitemapUrl[] = [];

    const urlElements = xmlDoc.getElementsByTagName("url");

    for (let i = 0; i < urlElements.length; i++) {
      const urlElement = urlElements[i];
      const loc = urlElement.getElementsByTagName("loc")[0]?.textContent || "";
      const lastmod =
        urlElement.getElementsByTagName("lastmod")[0]?.textContent;
      const changefreq =
        urlElement.getElementsByTagName("changefreq")[0]?.textContent ||
        "weekly";
      const priority = parseFloat(
        urlElement.getElementsByTagName("priority")[0]?.textContent || "0.5",
      );

      // Extract path from full URL
      const url = new URL(loc);
      const path = url.pathname;

      urls.push({
        path,
        priority,
        changefreq,
        lastmod: lastmod || undefined,
      });
    }

    return urls;
  }

  /**
   * Lấy tất cả sitemaps dưới dạng object
   */
  async getAllSitemaps(): Promise<{
    pages: SitemapUrl[];
    movies: SitemapUrl[];
    episodes: SitemapUrl[];
    categories: SitemapUrl[];
    posts: SitemapUrl[];
  }> {
    try {
      const [pagesXml, moviesXml, episodesXml, categoriesXml, postsXml] =
        await Promise.all([
          this.getPageSitemap(),
          this.getMovieSitemap(),
          this.getEpisodeSitemap(),
          this.getCategorySitemap(),
          this.getPostSitemap(),
        ]);

      return {
        pages: this.parseSitemapXml(pagesXml),
        movies: this.parseSitemapXml(moviesXml),
        episodes: this.parseSitemapXml(episodesXml),
        categories: this.parseSitemapXml(categoriesXml),
        posts: this.parseSitemapXml(postsXml),
      };
    } catch (error) {
      console.error("Error fetching all sitemaps:", error);
      throw error;
    }
  }
}

export const sitemapService = new SitemapService();
