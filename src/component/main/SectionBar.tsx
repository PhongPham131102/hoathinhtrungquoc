/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Image from "next/image";
import Link from "next/link";
import { useSidebarData } from "@/hooks/useSidebarData";

interface SectionBarProps {
  pageType?: "movie" | "news" | "article";
}

export default function SectionBar({ pageType = "movie" }: SectionBarProps) {
  const { films, posts, position, side, loading, active, setActive } =
    useSidebarData();
  const tabs = [
    { id: "day", label: "Ngày" },
    { id: "week", label: "Tuần" },
    { id: "month", label: "Tháng" },
    { id: "all", label: "Tất cả" },
  ];

  return (
    <div className="text-white p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-[#1a1a1a] border border-white/10">
      {/* Trang bài viết/tin tức: Hiển thị bài viết trước */}
      {(pageType === "news" || pageType === "article") && posts.length > 0 && (
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <h3 className="text-base sm:text-lg font-bold gradient-text">
              Bài viết mới
            </h3>
            <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
          </div>

          {/* Posts List */}
          <div className="space-y-2 sm:space-y-3">
            {posts.slice(0, 3).map((post) => (
              <Link
                key={post._id}
                href={`/bai-viet/${post.slug}`}
                className="block group"
              >
                <div className="flex items-start overflow-hidden relative bg-[#252525] border border-white/5 rounded-lg sm:rounded-xl p-3 sm:p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/20 hover:scale-[1.01] sm:hover:scale-[1.02]">
                  <div className="relative min-w-[60px] max-w-[60px] sm:min-w-[80px] sm:max-w-[80px] h-[80px] sm:h-[110px] overflow-hidden rounded-md sm:rounded-lg">
                    <Image
                      src={post?.image?.url || "/placeholder-image.jpg"}
                      alt={post?.image?.alt || post.title}
                      width={80}
                      height={110}
                      className="object-cover w-full h-full rounded-md sm:rounded-lg group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  <div className="flex flex-col flex-1 ml-3 sm:ml-4">
                    <h3 className="text-xs sm:text-sm leading-4 sm:leading-5 font-medium line-clamp-2 group-hover:text-primary transition-colors duration-300 text-white">
                      {post.title}
                    </h3>
                    <p className="text-white/60 text-xs mt-1 leading-relaxed line-clamp-2 hidden sm:block">
                      {post.pageDescription && post.pageDescription.length > 100
                        ? `${post.pageDescription.substring(0, 100)}...`
                        : post.pageDescription}
                    </p>
                    <div className="flex items-center gap-2 mt-1 sm:mt-2">
                      <span className="text-white/40 text-xs">•</span>
                      <span className="text-white/60 text-xs">
                        {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Trang phim hoặc tất cả các trang khác: Hiển thị top thịnh hành phim */}
      <div className="relative my-3 sm:my-4">
        {/* TITLE */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 mb-3">
          <h3 className="text-base sm:text-lg font-bold gradient-text">
            Top thịnh hành
          </h3>

          {/* TABS - Chỉ hiển thị cho trang phim */}
          {pageType === "movie" && (
            <div className="grid grid-cols-4 sm:flex bg-[#252525] rounded-lg sm:rounded-xl p-0.5 sm:p-1 gap-0.5 sm:gap-0 sm:overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  className={`px-1 py-1.5 sm:px-2 sm:py-2 text-xs font-medium rounded-md sm:rounded-lg transition-colors duration-200 whitespace-nowrap sm:flex-shrink-0 text-center ${
                    active === tab.id
                      ? "bg-primary/20 border border-primary/50 text-white shadow-lg shadow-primary/30"
                      : "text-white/70 hover:text-white hover:bg-white/5"
                  }`}
                  onClick={() => setActive(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="tab-content">
        <div role="tabpanel" className="tab-pane active relative">
          {/* List phim */}
          <div className="space-y-2 sm:space-y-3">
            {loading &&
              Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-start overflow-hidden relative bg-[#252525] border border-white/5 rounded-lg sm:rounded-xl p-3 sm:p-4"
                >
                  <div className="relative min-w-[60px] max-w-[60px] sm:min-w-[80px] sm:max-w-[80px] h-[80px] sm:h-[110px] bg-gray-700 rounded-md sm:rounded-lg animate-pulse"></div>
                  <div className="flex flex-col flex-1 ml-3 sm:ml-4 space-y-2">
                    <div className="h-3 sm:h-4 bg-gray-700 rounded animate-pulse"></div>
                    <div className="h-2 sm:h-3 bg-gray-600 rounded w-3/4 animate-pulse"></div>
                    <div className="h-2 sm:h-3 bg-gray-600 rounded w-1/2 animate-pulse"></div>
                  </div>
                </div>
              ))}

            {!loading &&
              films.map((film, index) => {
                const rating = film.rating?.average?.toFixed(1) || "N/A";

                // Định nghĩa màu sắc cho top 3
                const topColors = [
                  {
                    gradient: "from-yellow-400 to-yellow-600",
                    text: "text-yellow-400",
                    shadow: "shadow-yellow-500/50",
                  }, // Top 1 - Vàng
                  {
                    gradient: "from-gray-300 to-gray-500",
                    text: "text-gray-300",
                    shadow: "shadow-gray-400/50",
                  }, // Top 2 - Bạc
                  {
                    gradient: "from-amber-600 to-amber-800",
                    text: "text-amber-600",
                    shadow: "shadow-amber-600/50",
                  }, // Top 3 - Đồng
                ];

                const isTopThree = index < 3;
                const topStyle = isTopThree ? topColors[index] : null;

                return (
                  <div
                    key={film._id}
                    className="
                    flex items-start overflow-hidden relative
                    bg-[#252525] border border-white/5 rounded-lg sm:rounded-xl
                    transition-all duration-200
                    hover:border-primary/30 hover:shadow-lg hover:shadow-primary/20 hover:scale-[1.01] sm:hover:scale-[1.02]
                    p-3 sm:p-4
                  "
                  >
                    {/* Top Badge */}
                    {isTopThree && topStyle && (
                      <div className="absolute -left-0.5 -top-0.5 sm:-left-1 sm:-top-1 z-10">
                        <div
                          className={`relative w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center bg-gradient-to-br ${topStyle.gradient} rounded-full shadow-lg ${topStyle.shadow} border-2 border-white/20`}
                        >
                          <span className="text-white font-extrabold text-xs sm:text-lg drop-shadow-lg">
                            {index + 1}
                          </span>
                          {/* Crown icon for top 1 */}
                          {index === 0 && (
                            <div className="absolute -top-1 -right-1 sm:-top-2 sm:-right-1">
                              <span className="text-sm sm:text-xl">👑</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <Link
                      href={`/phim/${film.slug}`}
                      className="flex items-start gap-3 sm:gap-4 w-full group"
                      title={film.title}
                    >
                      <div className="relative min-w-[60px] max-w-[60px] sm:min-w-[80px] sm:max-w-[80px] overflow-hidden rounded-md sm:rounded-lg">
                        <Image
                          src={film.image.url}
                          alt={film.image.alt || film.title}
                          width={80}
                          height={110}
                          className="object-cover w-full h-[80px] sm:h-[110px] rounded-md sm:rounded-lg group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      <div className="flex flex-col flex-1">
                        <p
                          className={`text-xs sm:text-sm leading-4 sm:leading-5 font-medium line-clamp-2 group-hover:text-primary transition-colors duration-300 ${
                            isTopThree ? "text-white font-bold" : "text-white"
                          }`}
                        >
                          {film.title}
                        </p>
                        <p className="text-white/60 text-xs line-clamp-2 mt-1">
                          {film.origin_name}
                        </p>
                        <div className="flex items-center gap-2 mt-1 sm:mt-2">
                          <div className="flex items-center gap-1">
                            <svg
                              className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-yellow-400"
                              viewBox="0 0 24 24"
                            >
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                            <span
                              className={`text-xs font-medium ${
                                isTopThree && topStyle
                                  ? topStyle.text
                                  : "text-primary"
                              }`}
                            >
                              {rating}
                            </span>
                          </div>
                          <span className="text-white/40 text-xs">•</span>
                          <span className="text-white/60 text-xs">
                            {film.year}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
