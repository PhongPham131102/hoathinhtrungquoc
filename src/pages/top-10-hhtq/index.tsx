"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import SidebarWrapper from "@/component/main/SidebarWrapper";
import { sidebarService, type SidebarMovieEntity } from "@/services/sidebar";
import SeoHead from "@/components/SeoHead";
import { useSeoData } from "@/services/seo";

export default function Top10Page() {
  const [active, setActive] = useState("day");
  const [movies, setMovies] = useState<SidebarMovieEntity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Tabs cho Top 10 - chỉ có 4 tab như trong SectionBar
  const top10Tabs = [
    { label: "NGÀY", type: "day" },
    { label: "TUẦN", type: "week" },
    { label: "THÁNG", type: "month" },
    { label: "TẤT CẢ", type: "all" },
  ];

  // Fetch movies từ sidebar service theo period
  useEffect(() => {
    let isMounted = true;
    const fetchMovies = async () => {
      try {
        setLoading(true);

        const data = await sidebarService.getSidebarMoviesByPeriod(
          active as "day" | "week" | "month" | "all",
        );

        if (!isMounted) return;

        // Lấy top 10 phim (có thể ít hơn nếu không đủ dữ liệu)
        setMovies(data.slice(0, 10));
      } catch (error) {
        if (!isMounted) return;
        console.error("Error fetching Top10 movies:", error);
        setMovies([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMovies();
    return () => {
      isMounted = false;
    };
  }, [active]);

  // Lấy SEO từ API cho trang top 10
  const { seoData: apiSeoData } = useSeoData("top-10-hhtq");

  // Tạo schema JSON-LD cho ItemList Top 10
  const top10Schema =
    movies.length > 0
      ? (() => {
          const baseSchema: any = {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Top 10 HHTQ - ${top10Tabs.find((tab) => tab.type === active)?.label || "NGÀY"}`,
            description: `Bảng xếp hạng Top 10 phim hoạt hình Trung Quốc thịnh hành theo ${top10Tabs.find((tab) => tab.type === active)?.label?.toLowerCase() || "ngày"}`,
            itemListOrder: "Descending",
            numberOfItems: movies.length,
            itemListElement: movies.map((movie, index) => {
              const item: any = {
                "@type": "ListItem",
                position: index + 1,
                url: `https://hoathinhtrungquoc.top/phim/${movie.slug}`,
                name: movie.title,
              };

              // Thêm description nếu có
              if (movie.description || movie.film_description) {
                item.description = movie.description || movie.film_description;
              }

              // Thêm image nếu có
              if (movie.image?.url) {
                item.image = movie.image.url;
              }

              // Thêm datePublished nếu có
              if (movie.createdAt) {
                item.datePublished = new Date(movie.createdAt)
                  .toISOString()
                  .split("T")[0];
              }

              return item;
            }),
          };

          return baseSchema;
        })()
      : null;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <SeoHead
        title="Top 10 phim thịnh hành"
        description="Bảng xếp hạng Top 10 phim hoạt hình thịnh hành theo ngày/tuần/tháng."
        canonical={
          typeof window !== "undefined" ? window.location.href : undefined
        }
        seoData={apiSeoData}
        jsonLd={top10Schema}
        breadcrumbs={[
          {
            name: "Top 10 HHTQ",
            url:
              typeof window !== "undefined"
                ? window.location.href
                : "https://hoathinhtrungquoc.top/top-10-hhtq",
          },
        ]}
      />
      <div className="container-custom py-8">
        <SidebarWrapper pageType="movie">
          {/* TIÊU ĐỀ */}
          <div className="movies-header flex items-center gap-3 pb-6">
            <h2 className="!text-2xl font-bold gradient-text">Top 10 HHTQ</h2>
            <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
          </div>
          <div className="relative">
            <div className="container-custom text-white">
              {/* Tabs cho các khoảng thời gian */}
              <div className="glass rounded-xl p-1 mb-8 max-w-md mx-auto">
                <ul className="flex justify-between">
                  {top10Tabs.map((tab) => (
                    <li key={tab.type} className="flex-1 text-center">
                      <button
                        className={`w-full px-4 py-3 text-sm font-semibold rounded-lg transition-all duration-300 ${
                          active === tab.type
                            ? "glass border border-primary/50 glow text-white bg-gradient-to-r from-orange-400/20 to-red-500/20"
                            : "text-white/70 hover:text-white hover:bg-white/5"
                        }`}
                        onClick={() => setActive(tab.type)}
                      >
                        {tab.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* GRID PHIM TOP 10 */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
                {loading &&
                  Array.from({ length: 8 }).map((_, index) => (
                    <article key={index} className="group">
                      <div className="max-h-[300px] relative overflow-hidden rounded-2xl shadow-lg">
                        <div className="relative aspect-[2/3] w-full overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 animate-pulse" />
                      </div>
                      <div className="mt-3 px-1 space-y-2">
                        <div className="h-4 bg-white/10 rounded" />
                        <div className="h-3 bg-white/10 rounded w-2/3" />
                      </div>
                    </article>
                  ))}
                {!loading &&
                  movies.map((movie, index) => (
                    <article key={index} className="group cursor-pointer">
                      <Link href={`/phim/${movie.slug}`} className="block">
                        <div className="max-h-[300px] relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-primary/30 transition-shadow duration-300">
                          {/* POSTER */}
                          <div className="relative aspect-[2/3] w-full overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900">
                            <Image
                              src={movie.image.url}
                              alt={movie.image.alt || movie.title}
                              title={movie.image.title || movie.title}
                              width={300}
                              height={450}
                              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300 ease-out"
                              loading={index > 3 ? "lazy" : "eager"}
                              priority={index <= 3}
                            />

                            {/* Gradient overlay on hover */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                            {/* Play icon on hover */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <div className="w-16 h-16 rounded-full bg-primary/90 backdrop-blur-sm flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
                                <svg
                                  className="w-8 h-8 text-white ml-1"
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M8 5v14l11-7z" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          {/* Ranking badge cho top-10-hhtq */}
                          <div className="absolute top-3 left-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-lg border-2 border-white/30">
                              <span className="text-white text-sm font-black drop-shadow-md">
                                {index + 1}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* TITLE - Always visible below */}
                        <div className="mt-3 px-1">
                          <h3 className="text-white font-bold text-sm line-clamp-2 mb-1 group-hover:text-primary transition-colors duration-200">
                            {movie.title}
                          </h3>
                          <p className="text-white/60 text-xs line-clamp-1">
                            {movie.origin_name}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-white/40 text-xs">•</span>
                            <span className="text-white/60 text-xs">
                              {movie.year}
                            </span>
                          </div>
                        </div>
                      </Link>
                    </article>
                  ))}
              </div>

              {/* Empty State */}
              {!loading && movies.length === 0 && (
                <div className="text-center py-16">
                  <div className="text-6xl mb-6">🏆</div>
                  <h3 className="text-2xl font-bold text-white mb-3">
                    Chưa có dữ liệu Top 10
                  </h3>
                  <p className="text-white/60 text-lg mb-6">
                    Hiện tại chưa có dữ liệu để hiển thị bảng xếp hạng Top 10
                  </p>
                </div>
              )}
            </div>
          </div>
        </SidebarWrapper>
      </div>
    </div>
  );
}
