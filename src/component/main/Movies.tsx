/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  moviesService,
  type GetMoviesParams,
  type MovieEntity,
} from "@/services/movies";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CategorySeoMeta {
  name?: string;
  keyword?: string;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
}

interface Props {
  slug: string;
  filters?: {
    type?: "single" | "series";
    status?: "ongoing" | "complete";
    category?: string;
    search?: string;
  };
  isHome?: boolean;
  onCategorySeo?: (seo: CategorySeoMeta) => void;
}

export default function Movies({
  slug,
  filters,
  onCategorySeo,
  isHome = false,
}: Props) {
  const allCategories: { name: string; url: string }[] = [
    { name: "Hài hước", url: "hai-huoc" },
    { name: "Hoạt hình QQ", url: "hoat-hinh-qq" },
    { name: "HH Kungfu", url: "hh-kungfu" },
    { name: "CN Animation", url: "cn-animation" },
    { name: "Trùng sinh", url: "trung-sinh" },
    { name: "Hiện đại", url: "hien-dai" },
    { name: "Kiếm hiệp", url: "kiem-hiep" },
    { name: "Cổ trang", url: "co-trang" },
    { name: "Tiên hiệp", url: "tien-hiep" },
    { name: "Xuyên không", url: "xuyen-khong" },
    { name: "Huyền huyễn", url: "huyen-huyen" },
  ];
  const [movies, setMovies] = useState<MovieEntity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: isHome ? 16 : 12,
    total: 0,
    totalPages: 0,
  });
  const [title, setTitle] = useState<string>("");
  const [params, setParams] = useState<GetMoviesParams>({
    page: 1,
    limit: isHome ? 16 : 12,
    sortBy: "newest",
  });

  // Local filter UI state
  // Applied filters (thực thi khi bấm Lọc phim)
  const [uiYear, setUiYear] = useState<string | undefined>(undefined);
  const [uiType, setUiType] = useState<"single" | "series" | undefined>(
    undefined,
  );
  const [uiCategory, setUiCategory] = useState<string | undefined>(undefined);
  // Draft filters (UI selections)
  const [draftYear, setDraftYear] = useState<string | undefined>(undefined);
  const [draftType, setDraftType] = useState<"single" | "series" | undefined>(
    undefined,
  );
  const [draftCategory, setDraftCategory] = useState<string | undefined>(
    undefined,
  );
  const [uiStatus, setUiStatus] = useState<"ongoing" | "complete" | undefined>(
    undefined,
  );
  const [draftStatus, setDraftStatus] = useState<
    "ongoing" | "complete" | undefined
  >(undefined);

  // Tự chọn sort theo slug và áp dụng filters
  useEffect(() => {
    const newParams: GetMoviesParams = { page: 1, limit: isHome ? 16 : 12, sortBy: "newest" };

    // Áp dụng filters từ props
    if (filters) {
      if (filters.type) {
        newParams.movieType = filters.type;
      }
      if (filters.status) {
        newParams.movieStatus = filters.status;
      }
      if (filters.category) {
        newParams.movieCategory = filters.category;
      }
      if (filters.search) {
        newParams.search = filters.search;
      }
    }

    // Map slug thành filters cụ thể
    switch (slug) {
      case "phim-le":
        newParams.movieType = "single";
        break;
      case "dang-chieu":
        newParams.movieStatus = "ongoing";
        break;
      case "hoan-thanh":
      case "phim-hoan-thanh":
        newParams.movieStatus = "complete";
        break;
      case "lich-chieu":
        // Có thể thêm filter theo ngày chiếu nếu cần
        break;
    }

    // Áp dụng filters từ UI
    if (uiType) newParams.movieType = uiType;
    if (uiYear) newParams.year = uiYear;
    if (uiCategory) newParams.movieCategory = uiCategory;
    if (uiStatus) newParams.movieStatus = uiStatus;

    setParams(newParams);
  }, [slug, filters, uiType, uiYear, uiCategory, uiStatus]);

  // Sync default UI selects with slug or incoming filters
  useEffect(() => {
    if (slug === "phim-le") {
      setUiType("single");
      setDraftType("single");
    } else if (filters?.type) {
      setUiType(filters.type);
      setDraftType(filters.type);
    }
    if (filters?.category) {
      setUiCategory(filters.category);
      setDraftCategory(filters.category);
    }
    if (slug === "dang-chieu") {
      setUiStatus("ongoing");
      setDraftStatus("ongoing");
    } else if (slug === "hoan-thanh"|| slug === "phim-hoan-thanh") {
      setUiStatus("complete");
      setDraftStatus("complete");
    }
  }, [slug, filters?.type]);

  // Khi đã áp dụng filter, đồng bộ ngược vào Select (để hiển thị đúng state)
  useEffect(() => {
    setDraftType(uiType);
    setDraftYear(uiYear);
    setDraftCategory(uiCategory);
    setDraftStatus(uiStatus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uiType, uiYear, uiCategory, uiStatus]);

  useEffect(() => {
    let isMounted = true;
    const fetchMovies = async () => {
      try {
        setLoading(true);
        // Scroll to header khi bắt đầu loading (chỉ khi không phải trang 1)
        if (params.page && params.page > 1) {
          const headerElement = document.querySelector(".movies-header");
          if (headerElement) {
            const elementPosition =
              headerElement.getBoundingClientRect().top + window.pageYOffset;
            window.scrollTo({ top: elementPosition - 130, behavior: "smooth" });
          }
        }

        const res = await moviesService.getPublicMovies(params);

        if (!isMounted) return;

        if (res && res.data && res.data.movies) {
          setMovies(res.data.movies);
          setPagination(res.data.pagination);
          setTitle(res.data.title || "");

          // Truyền thông tin SEO thể loại (nếu có) ra ngoài
          if (res.data.categorySeo && typeof onCategorySeo === "function") {
            // Chỉ emit khi thay đổi để tránh re-render loop
            setTimeout(() => {
              onCategorySeo(res.data.categorySeo as CategorySeoMeta);
            }, 0);
          }
        } else {
          console.error("Invalid response structure:", res);
          setMovies([]);
        }
      } catch (error) {
        if (!isMounted) return;
        console.error("Error fetching movies:", error);
        setMovies([]);
        setPagination((p) => ({ ...p, total: 0, totalPages: 0 }));
      } finally {
        if (isMounted) {
          setLoading(false);
          // Scroll to header khi loading xong (chỉ khi không phải trang 1)
          if (params.page && params.page > 1) {
            setTimeout(() => {
              const headerElement = document.querySelector(".movies-header");
              if (headerElement) {
                const elementPosition =
                  headerElement.getBoundingClientRect().top +
                  window.pageYOffset;
                window.scrollTo({
                  top: elementPosition - 130,
                  behavior: "smooth",
                });
              }
            }, 100);
          }
        }
      }
    };
    fetchMovies();
    return () => {
      isMounted = false;
    };
  }, [params]);

  // Unique categories derived from current list (for filter dropdown)
  const derivedCategories = useMemo(() => {
    const set = new Set<string>();
    const list: { name: string; url: string }[] = [];
    movies.forEach((m) => {
      m.category?.forEach((c) => {
        if (c?.url && !set.has(c.url)) {
          set.add(c.url);
          list.push({ name: c.name, url: c.url });
        }
      });
    });
    const merged = [...allCategories];
    list.forEach((c) => {
      if (!merged.find((m) => m.url === c.url)) merged.push(c);
    });
    return merged;
  }, [movies]);

  const pages = useMemo(() => {
    if (pagination.totalPages <= 1) return [] as any[];
    const visible = Math.min(5, pagination.totalPages);
    const start = Math.max(
      1,
      Math.min(
        pagination.totalPages - visible + 1,
        pagination.page - Math.floor(visible / 2),
      ),
    );
    const list: any[] = [];
    for (let i = 0; i < visible; i++) {
      const pageNum = start + i;
      list.push({
        page: pageNum,
        current: pageNum === pagination.page,
        href: pageNum === 1 ? "#" : `/page/${pageNum}`,
      });
    }
    if (start + visible - 1 < pagination.totalPages) list.push({ dots: true });
    if (!list.find((x) => x.page === pagination.totalPages))
      list.push({
        page: pagination.totalPages,
        href: `/page/${pagination.totalPages}`,
      });
    return list;
  }, [pagination]);

  return (
    <div className="relative">
      <div className="container-custom text-white">
        {/* TIÊU ĐỀ */}
        <div className="movies-header flex items-center gap-3 pb-6">
          {isHome ? (
            <h2 className="!text-[24px] font-bold gradient-text">
              {title || ""}
            </h2>
          ) : (
            <h1 className="text-2xl font-bold gradient-text">{title || ""}</h1>
          )}
          <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
        </div>

        {/* FILTER BAR for list pages */}
        {(["phim-le", "hoan-thanh", "the-loai", "dang-chieu", "tim-kiem", "phim-hoan-thanh"].includes(slug)) && (
          <>
            <div className="mb-8 p-4 border border-white/10 rounded-xl">

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {/* Type select */}
                <div className="flex items-center gap-2">
                  <Select
                    value={draftType ?? undefined}
                    onValueChange={(v) =>
                      setDraftType((v === "all" ? undefined : (v as any)))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Định dạng" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả</SelectItem>
                      <SelectItem value="single">Phim lẻ</SelectItem>
                      <SelectItem value="series">Phim bộ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Year select */}
                <div className="flex items-center gap-2">
                  <Select
                    value={draftYear ?? undefined}
                    onValueChange={(v) => setDraftYear(v === "all" ? undefined : v)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Năm" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả</SelectItem>
                      {Array.from({ length: new Date().getFullYear() - 2009 }).map(
                        (_, i) => {
                          const y = String(new Date().getFullYear() - i);
                          return (
                            <SelectItem key={y} value={y}>
                              {y}
                            </SelectItem>
                          );
                        },
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Category select */}
                <div className="flex items-center gap-2">
                  <Select
                    value={draftCategory ?? undefined}
                    onValueChange={(v) => setDraftCategory(v === "all" ? undefined : v)}
                  >
                    <SelectTrigger className="w-full min-w-[160px]">
                      <SelectValue placeholder="Thể loại" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả</SelectItem>
                      {derivedCategories.map((c) => (
                        <SelectItem key={c.url} value={c.url}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Status select */}
                <div className="flex items-center gap-2">
                  <Select
                    value={draftStatus ?? undefined}
                    onValueChange={(v) =>
                      setDraftStatus(v === "all" ? undefined : (v as any))
                    }
                  >
                    <SelectTrigger className="w-full min-w-[140px]">
                      <SelectValue placeholder="Trạng thái" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả</SelectItem>
                      <SelectItem value="ongoing">Đang chiếu</SelectItem>
                      <SelectItem value="complete">Hoàn thành</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setUiType(draftType);
                      setUiYear(draftYear);
                      setUiCategory(draftCategory);
                      setUiStatus(draftStatus);
                    }}
                    className="px-4 py-2 w-full text-sm hover:cursor-pointer bg-gradient-to-r from-primary to-accent hover:from-primary-dark hover:to-accent/80 text-white rounded-lg font-medium shadow-lg shadow-primary/30 transition-colors"
                  >
                    Lọc phim
                  </button>
                </div>
              </div>

            </div>

          </>
        )}

        {/* GRID PHIM */}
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

                    {/* TAG TẬP & TRẠNG THÁI */}
                    <div className="absolute top-2 left-2 right-2 flex items-center gap-1.5">
                      {/* Episode tag */}
                      <div className="bg-gradient-to-r from-primary to-accent rounded px-2 py-0.5 shadow-lg">
                        <span className="text-white text-[10px] sm:text-xs font-bold">
                          {movie.type !== "series"
                            ? "Full Vietsub"
                            : movie.total_episode
                              ? `Tập ${movie.total_episode}`
                              : movie.year}
                        </span>
                        {movie.type === "series" &&
                          movie?.movieStatus == "complete" && (
                            <span className="ml-1 text-yellow-300 text-[10px] sm:text-xs font-bold">
                              END
                            </span>
                          )}
                      </div>

                      {/* Status tag */}
                      <div className="bg-emerald-500 rounded px-2 py-0.5 shadow-lg">
                        <span className="text-white text-[10px] sm:text-xs font-bold">
                          {movie.quality || "HD"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* TITLE - Always visible below */}
                  <div className="mt-3 px-1">
                    {isHome ? (
                      <h3 className="!text-[15px] text-white font-bold line-clamp-2 mb-1 group-hover:text-primary transition-colors duration-200">
                        {movie.title}
                      </h3>
                    ) : (
                      <h2 className="!text-[15px] text-white font-bold line-clamp-2 mb-1 group-hover:text-primary transition-colors duration-200">
                        {movie.title}
                      </h2>
                    )}

                    <p className="text-white/60 text-xs line-clamp-1">
                      {movie.origin_name}
                    </p>
                  </div>
                </Link>
              </article>
            ))}
        </div>

        {/* Empty State */}
        {!loading && movies.length === 0 && (
          <div className="text-center py-20">
            {/* Animated Icon */}
            <div className="relative mb-8 animate-fade-in">
              <div className="w-32 h-32 mx-auto relative animate-float">
                {/* Outer ring with animation */}
                <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse animate-glow"></div>
                <div className="absolute inset-2 rounded-full border-4 border-primary/30 animate-ping"></div>

                {/* Main icon container */}
                <div className="absolute inset-4 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
                  {slug === "tim-kiem" && filters?.search ? (
                    <svg
                      className="w-12 h-12 text-primary/70 animate-bounce"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-12 h-12 text-primary/70 animate-bounce"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                  )}
                </div>
              </div>

              {/* Floating particles */}
              <div
                className="absolute top-0 left-1/4 w-2 h-2 bg-primary/50 rounded-full animate-particle-float"
                style={{ animationDelay: "0.5s" }}
              ></div>
              <div
                className="absolute top-8 right-1/4 w-1 h-1 bg-accent/70 rounded-full animate-particle-float"
                style={{ animationDelay: "1s" }}
              ></div>
              <div
                className="absolute bottom-4 left-1/3 w-1.5 h-1.5 bg-primary/60 rounded-full animate-particle-float"
                style={{ animationDelay: "1.5s" }}
              ></div>
              <div
                className="absolute top-4 right-1/3 w-1 h-1 bg-accent/50 rounded-full animate-particle-float"
                style={{ animationDelay: "2s" }}
              ></div>
              <div
                className="absolute bottom-8 right-1/5 w-1.5 h-1.5 bg-primary/40 rounded-full animate-particle-float"
                style={{ animationDelay: "0.8s" }}
              ></div>
            </div>

            {/* Title */}
            <h3 className="text-3xl font-bold gradient-text mb-4">
              {slug === "tim-kiem" && filters?.search
                ? "Không tìm thấy kết quả nào"
                : "Không tìm thấy phim nào"}
            </h3>

            {/* Description */}
            <p className="text-white/70 text-lg mb-8 max-w-md mx-auto leading-relaxed">
              {slug === "tim-kiem" && filters?.search
                ? `Không có phim nào khớp với từ khóa "${filters.search}". Hãy thử với từ khóa khác.`
                : "Hiện tại chưa có phim nào trong thể loại này. Chúng tôi sẽ cập nhật sớm nhất có thể."}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
              <Link
                href="/"
                className="group relative px-8 py-4 bg-gradient-to-r from-primary to-accent hover:from-primary-dark hover:to-accent/80 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-primary/25"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    />
                  </svg>
                  Về trang chủ
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              </Link>

              <Link
                href="/phim-moi-cap-nhat"
                className="group relative px-8 py-4 glass hover:bg-white/20 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-white/10"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                  {slug === "tim-kiem" && filters?.search
                    ? "Xem tất cả phim"
                    : "Xem phim mới"}
                </span>
              </Link>
            </div>

            {/* Additional Suggestions */}
            {slug === "tim-kiem" && filters?.search && (
              <div className="mt-8 p-6 glass rounded-xl max-w-md mx-auto">
                <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                    />
                  </svg>
                  Gợi ý tìm kiếm
                </h4>
                <ul className="text-white/60 text-sm space-y-2 text-left">
                  <li>• Kiểm tra chính tả từ khóa</li>
                  <li>• Thử từ khóa ngắn hơn</li>
                  <li>• Sử dụng từ khóa tiếng Việt hoặc tiếng Anh</li>
                  <li>• Tìm theo tên diễn viên hoặc đạo diễn</li>
                </ul>
              </div>
            )}
          </div>
        )}

        {/* PHÂN TRANG - chỉ hiển thị khi có dữ liệu */}
        {!loading && movies.length > 0 && pagination.totalPages > 1 && (
          <div className="flex justify-center mt-8 sm:mt-12">
            <div className="bg-black/80 backdrop-blur-sm border border-white/20 rounded-xl sm:rounded-2xl p-1 sm:p-2">
              <ul className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto max-w-full">
                {/* Previous button */}
                <li className="flex-shrink-0">
                  <Link
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (pagination.page > 1) {
                        setParams((prev) => ({
                          ...prev,
                          page: pagination.page - 1,
                        }));
                      }
                    }}
                    className={`px-2 py-2 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm flex items-center transition-all duration-300 ${pagination.page <= 1
                      ? "text-white/30 cursor-not-allowed"
                      : "text-white/70 hover:text-white bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40"
                      }`}
                  >
                    <span className="hidden sm:inline">❮</span>
                    <span className="sm:hidden">‹</span>
                  </Link>
                </li>

                {/* Page numbers */}
                {pages.map((item, idx) =>
                  item.dots ? (
                    <li key={idx} className="flex-shrink-0">
                      <span className="px-2 py-2 sm:px-4 sm:py-2 text-white/50 text-xs sm:text-sm">
                        …
                      </span>
                    </li>
                  ) : item.current ? (
                    <li key={idx} className="flex-shrink-0">
                      <span className="px-2 py-2 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl text-white text-xs sm:text-sm font-semibold bg-primary border border-primary/50 glow">
                        {item.page}
                      </span>
                    </li>
                  ) : (
                    <li key={idx} className="flex-shrink-0">
                      <Link
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setParams((prev) => ({
                            ...prev,
                            page: item.page as number,
                          }));
                        }}
                        className="px-2 py-2 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm text-white/70 hover:text-white bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 transition-all duration-300"
                      >
                        {item.page}
                      </Link>
                    </li>
                  ),
                )}

                {/* Next button */}
                <li className="flex-shrink-0">
                  <Link
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (pagination.page < pagination.totalPages) {
                        setParams((prev) => ({
                          ...prev,
                          page: pagination.page + 1,
                        }));
                      }
                    }}
                    className={`px-2 py-2 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm flex items-center transition-all duration-300 ${pagination.page >= pagination.totalPages
                      ? "text-white/30 cursor-not-allowed"
                      : "text-white/70 hover:text-white bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40"
                      }`}
                  >
                    <span className="hidden sm:inline">❯</span>
                    <span className="sm:hidden">›</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
