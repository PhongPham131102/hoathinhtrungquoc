import { GetServerSideProps } from "next";
import { sitemapService } from "@/services/sitemap";

interface SitemapProps {
  sitemap: string;
}

export default function CategorySitemap({ sitemap }: SitemapProps) {
  return null;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  try {
    const sitemap = await sitemapService.getCategorySitemap();

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");

    res.write(sitemap);
    res.end();

    return {
      props: {
        sitemap,
      },
    };
  } catch (error) {
    console.error("Error generating category sitemap:", error);

    const fallbackSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://hoathinhtrungquoc.top/</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1</priority>
  </url>
</urlset>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.write(fallbackSitemap);
    res.end();

    return {
      props: {
        sitemap: fallbackSitemap,
      },
    };
  }
};
