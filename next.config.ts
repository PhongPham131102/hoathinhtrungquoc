import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  eslint: {
    // Bỏ qua lỗi/warning ESLint khi chạy build
    ignoreDuringBuilds: true,
  },
  async redirects() {
    return [
      {
        source: "/the-loai",
        has: [
          {
            type: "query",
            key: "category",
          },
        ],
        destination: "/the-loai/:category",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hoathinh3d.gg",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "hhtq.io",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "api.hoathinhtrungquoc.top",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "api.hoathinhtrungquoc.top",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "1212",
        pathname: "/uploads/**",
      },
    ],
  },
  // Cấu hình headers cho CORS
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET,OPTIONS,PATCH,DELETE,POST,PUT",
          },
          {
            key: "Access-Control-Allow-Headers",
            value:
              "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
