import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const source = url.pathname;

  const skipPaths = [
    "/_next",
    "/api",
    "/static",
    "/favicon.ico",
    "/robots.txt",
    "/sitemap.xml",
    "/manifest.json",
    "/sw.js",
    "/workbox-",
    "/_vercel",
  ];

  if (skipPaths.some((path) => source.startsWith(path))) {
    return NextResponse.next();
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://api.hoathinhtrungquoc.top/api/v1";
  const apiUrl = `${baseUrl}/redirections/check?source=${encodeURIComponent(
    source,
  )}&t=${Date.now()}`;

  try {
    // Sử dụng timeout ngắn để không làm chậm trang
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 giây timeout

    const res = await fetch(apiUrl, {
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "HHTQ-Middleware/1.0",
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return NextResponse.next();
    }

    const data = await res.json();

    // Xử lý response format: { statusCode: 200, data: { destination, type } }
    if (data && data.data && data.data.destination) {
      // Có redirect => trả redirect tương ứng
      const redirectData = data.data;
      const status = redirectData.type || 301;

      // Đảm bảo destination là URL hợp lệ
      let destination: string;
      if (redirectData.destination.startsWith("http")) {
        destination = redirectData.destination;
      } else {
        destination = new URL(redirectData.destination, req.url).toString();
      }

      return NextResponse.redirect(destination, status);
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.warn("⏰ Redirect middleware timeout:", source);
    } else {
      console.error("💥 Redirect middleware error:", error);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Test với matcher đơn giản trước
    "/(.*)",
  ],
};
