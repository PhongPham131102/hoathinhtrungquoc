import { GetServerSideProps } from "next";

export default function RobotsTxt() {
  return null;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  try {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      "https://api.hoathinhtrungquoc.top/api/v1";
    const response = await fetch(`${apiUrl}/robot-txt/robots.txt`);

    if (!response.ok) {
      // Fallback content nếu API không hoạt động
      const fallbackContent = `User-agent: *
Disallow: /admin/
Disallow: /api/
Allow: /

Sitemap: ${
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3002"
      }/sitemap.xml`;

      res.setHeader("Content-Type", "text/plain");
      res.setHeader("Cache-Control", "public, max-age=3600"); // 1h cache
      res.write(fallbackContent);
      res.end();

      return { props: {} };
    }

    const content = await response.text();

    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Cache-Control", "public, max-age=3600"); // 1h cache
    res.write(content);
    res.end();

    return { props: {} };
  } catch (error) {
    console.error("Error fetching robots.txt:", error);

    // Fallback content khi có lỗi
    const fallbackContent = `User-agent: *
Disallow: /admin/
Disallow: /api/
Allow: /

Sitemap: ${
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3002"
    }/sitemap.xml`;

    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Cache-Control", "public, max-age=300"); // 5min cache for error
    res.write(fallbackContent);
    res.end();

    return { props: {} };
  }
};
