import { GetServerSideProps } from "next";
import { sitemapService } from "@/services/sitemap";

interface SitemapProps {
  sitemapIndex: string;
}

export default function SitemapIndex({ sitemapIndex }: SitemapProps) {
  // Return raw XML content
  return null;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  try {
    // Lấy sitemap index từ backend
    const sitemapIndex = await sitemapService.getSitemapIndex();

    // Set response headers cho XML
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600"); // Cache 1 hour

    // Write XML content to response
    res.write(sitemapIndex);
    res.end();

    return {
      props: {
        sitemapIndex,
      },
    };
  } catch (error) {
    console.error("Error generating sitemap:", error);

    // Fallback sitemap nếu có lỗi
    const fallbackSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://hoathinhtrungquoc.top/sitemap-page.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
</sitemapindex>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.write(fallbackSitemap);
    res.end();

    return {
      props: {
        sitemapIndex: fallbackSitemap,
      },
    };
  }
};
