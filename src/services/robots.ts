export const robotsService = {
  // Lấy robots.txt trực tiếp từ backend API
  async getRobotTxtContent(): Promise<string> {
    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://api.hoathinhtrungquoc.top/api/v1";
      const response = await fetch(`${apiUrl}/robot-txt/robots.txt`);

      if (!response.ok) {
        throw new Error("Failed to fetch robots.txt");
      }

      return await response.text();
    } catch (error) {
      console.error("Error fetching robots.txt content:", error);

      // Fallback content khi API không hoạt động
      return `User-agent: *
Disallow: /admin/
Disallow: /api/
Allow: /

Sitemap: ${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3002"}/sitemap.xml`;
    }
  },
};
