"use client";

import {
  MovieDetailEntity,
  moviesService,
  CategoryEntity,
  EpisodeEntity,
  MoviePartEntity,
  MovieEntity,
} from "@/services/movies";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useRef, useState } from "react";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes } from "@fortawesome/free-solid-svg-icons";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import SeoHead from "@/components/SeoHead";
import VideoPlayer from "@/components/VideoPlayer";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

export default function ShowTimes() {
  const [showMore, setShowMore] = useState(false);
  const [movieData, setMovieData] = useState<MovieDetailEntity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"info" | "video">("info");
  const [selectedEpisode, setSelectedEpisode] = useState<EpisodeEntity | null>(
    null,
  );
  const [similarMovies, setSimilarMovies] = useState<MovieEntity[]>([]);
  const [selectedServerIndex, setSelectedServerIndex] = useState(0);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [comments, setComments] = useState<
    Array<{
      _id: string;
      authorName: string;
      authorEmail: string;
      content: string;
      status: string;
      rating?: number;
      createdAt: string;
      updatedAt: string;
    }>
  >([]);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentPagination, setCommentPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [commentForm, setCommentForm] = useState({
    authorName: "",
    content: "",
    rating: 0,
  });

  const artPlayerRef = useRef<any>(null);
  const router = useRouter();
  const { toast } = useToast();

  // Helper: parse episode from URL like /phim/[slug]/tap-12
  const getEpisodeFromRoute = (): string | null => {
    const slugParam = router.query.slug;
    if (!slugParam) return null;
    const parts = Array.isArray(slugParam) ? slugParam : [slugParam];
    if (parts.length >= 2) {
      const epPart = parts[1];
      const match = String(epPart).match(/^tap-(\d+)$/);
      if (match) return match[1];
    }
    return null;
  };

  useEffect(() => {
    const fetchMovieData = async () => {
      if (!router.query.slug) return;

      try {
        setLoading(true);
        setError(null);
        const slug = Array.isArray(router.query.slug)
          ? router.query.slug[0]
          : router.query.slug;
        const data = await moviesService.getMovieDetail(slug);
        setMovieData(data);

        // Load rating và comments nếu có movie ID
        if (data._id) {
          try {
            const [ratingData, commentsData, similarMoviesData] = await Promise.all([
              moviesService.getMovieRating(data._id).catch(() => null),
              moviesService.getMovieComments(data._id, 1, 10).catch(() => null),
              moviesService.getSimilarMovies(slug, 6).catch(() => null),
            ]);

            if (ratingData) {
              setMovieData((prev) =>
                prev
                  ? {
                    ...prev,
                    rating: {
                      rating: ratingData.rating,
                      count: ratingData.count,
                    },
                  }
                  : null,
              );
            }

            if (commentsData) {
              setComments(commentsData.data);
              setCommentPagination({
                page: commentsData.page,
                limit: commentsData.limit,
                total: commentsData.total,
                totalPages: commentsData.totalPages,
              });
            }
            if (similarMoviesData) {
              setSimilarMovies(similarMoviesData.data.similarMovies);
            }
          } catch (error) {
            console.error("Error fetching rating/comments:", error);
          }
        }
      } catch (err) {
        console.error("Error fetching movie data:", err);
        setError("Không thể tải thông tin phim");
      } finally {
        setLoading(false);
      }
    };

    fetchMovieData();
  }, [router.query.slug]);
  console.log("similarMovies: ", similarMovies);
  // When movie data is loaded, if route has tap-N, select that episode and open video mode
  useEffect(() => {
    if (!movieData || !movieData.episodes || movieData.episodes.length === 0)
      return;
    const routeEpisode = getEpisodeFromRoute();
    if (!routeEpisode) return;
    const ep = movieData.episodes.find(
      (e) => String(e.episode) === String(routeEpisode),
    );
    if (ep) {
      setSelectedEpisode(ep);
      setSelectedServerIndex(0);
      setViewMode("video");
    }
  }, [movieData, router.query.slug]);

  // Video player logic
  const currentVideoSrc = useMemo(() => {
    if (!selectedEpisode || !selectedEpisode.servers) return "";
    return selectedEpisode.servers[selectedServerIndex]?.linkM3u8 || "";
  }, [selectedEpisode, selectedServerIndex]);

  const handleEpisodeClick = (episode: EpisodeEntity) => {
    setSelectedEpisode(episode);
    setSelectedServerIndex(0);
    setViewMode("video");

    // Update URL to episode route - chỉ thêm /tap- cho phim bộ
    const baseSlug = Array.isArray(router.query.slug)
      ? router.query.slug[0]
      : String(router.query.slug || movieData?.slug || "");
    if (baseSlug) {
      if (movieData?.type === "series") {
        router.push(`/phim/${baseSlug}/tap-${episode.episode}`, undefined, {
          shallow: true,
        });
      } else {
        // Phim lẻ không thêm /tap-
        router.push(`/phim/${baseSlug}`, undefined, { shallow: true });
      }
    }

    // Auto scroll to video player with offset for fixed header
    setTimeout(() => {
      const videoSection = document.getElementById("video-player-section");
      if (videoSection) {
        const offset = 30; // Account for fixed header
        const elementPosition = videoSection.offsetTop;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    }, 100); // Small delay to ensure DOM is updated
  };

  const handleServerChange = (serverIndex: number) => {
    setSelectedServerIndex(serverIndex);

    // Cập nhật URL của video player khi chọn server khác
    if (
      artPlayerRef.current &&
      selectedEpisode?.servers?.[serverIndex]?.linkM3u8
    ) {
      const newSrc = selectedEpisode.servers[serverIndex].linkM3u8;
      artPlayerRef.current.url = newSrc;
      artPlayerRef.current.switchUrl(newSrc);
    }
  };

  const handleBackToInfo = () => {
    setViewMode("info");
    setSelectedEpisode(null);
    setSelectedServerIndex(0);

    // Revert URL back to movie root
    const baseSlug = Array.isArray(router.query.slug)
      ? router.query.slug[0]
      : String(router.query.slug || movieData?.slug || "");
    if (baseSlug) {
      router.push(`/phim/${baseSlug}`, undefined, { shallow: true });
    }
  };

  const handleLoadMoreComments = async () => {
    if (!movieData || commentLoading) return;

    setCommentLoading(true);
    try {
      const nextPage = commentPagination.page + 1;
      const commentsData = await moviesService.getMovieComments(
        movieData._id,
        nextPage,
        commentPagination.limit,
      );

      setComments((prev) => [...prev, ...commentsData.data]);
      setCommentPagination((prev) => ({
        ...prev,
        page: commentsData.page,
        total: commentsData.total,
        totalPages: commentsData.totalPages,
      }));
    } catch (error) {
      console.error("Error loading more comments:", error);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !movieData ||
      !commentForm.authorName.trim() ||
      !commentForm.content.trim()
    )
      return;

    setCommentSubmitting(true);
    try {
      await moviesService.createComment(
        movieData._id,
        commentForm.authorName.trim(),
        commentForm.content.trim(),
        undefined,
        commentForm.rating || undefined,
      );

      // Reload comments
      const commentsData = await moviesService.getMovieComments(
        movieData._id,
        1,
        10,
      );
      setComments(commentsData.data);
      setCommentPagination({
        page: commentsData.page,
        limit: commentsData.limit,
        total: commentsData.total,
        totalPages: commentsData.totalPages,
      });

      // Reset form
      setCommentForm({ authorName: "", content: "", rating: 0 });

      // Show success toast
      toast({
        title: "Thành công!",
        description:
          "Bình luận đã được gửi thành công! Vui lòng chờ admin duyệt.",
        variant: "success",
      });
    } catch (error) {
      console.error("Error submitting comment:", error);

      // Show error toast
      toast({
        title: "Lỗi!",
        description: "Có lỗi xảy ra khi gửi bình luận. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleRateMovie = async () => {
    if (!movieData || userRating === 0) return;

    setIsSubmittingRating(true);
    try {
      // Gọi service đánh giá phim
      await moviesService.rateMovie(movieData._id, userRating);

      // Cập nhật rating hiển thị
      const ratingData = await moviesService.getMovieRating(movieData._id);

      // Cập nhật state để hiển thị rating mới
      setMovieData((prev) =>
        prev
          ? {
            ...prev,
            rating: {
              rating: ratingData.rating,
              count: ratingData.count,
            },
          }
          : null,
      );

      // Show success toast
      toast({
        title: "Thành công!",
        description: "Đánh giá phim thành công!",
        variant: "success",
      });

      setShowRatingModal(false);
      setUserRating(0);
    } catch (error) {
      console.error("Error rating movie:", error);

      // Show error toast
      toast({
        title: "Lỗi!",
        description: "Có lỗi xảy ra khi đánh giá phim. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingRating(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a]">
        <div className="container-custom py-8">
          <div className="animate-pulse space-y-6">
            <div className="bg-[#1c1c1c] rounded-xl h-96"></div>
            <div className="bg-[#1c1c1c] rounded-xl h-64"></div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !movieData) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <SeoHead
          title="Không tìm thấy phim"
          description="Phim không tồn tại hoặc đã bị xóa."
        />
        <div className="text-center">
          <p className="text-red-500 text-xl mb-4">
            {error || "Không tìm thấy phim"}
          </p>
          <Link href="/" className="text-primary hover:text-primary/80">
            Quay về trang chủ
          </Link>
        </div>
      </div>
    );
  }
  // Build SEO for episode if selected
  const seoTitle = selectedEpisode
    ? `${movieData?.title} - ${movieData?.type === "series" ? `Tập ${selectedEpisode.episode}` : ""} | Hoạt Hình Trung Quốc`
    : movieData?.pageTitle;
  const seoDescription = selectedEpisode
    ? `${movieData?.title} - Tập ${selectedEpisode.episode}. ${movieData?.pageDescription || ""}`
    : movieData?.pageDescription;
  const canonicalUrl = (() => {
    if (typeof window === "undefined") return movieData?.canonicalUrl;
    const base = `${window.location.origin}/phim/${Array.isArray(router.query.slug) ? router.query.slug[0] : router.query.slug}`;
    return selectedEpisode ? `${base}/tap-${selectedEpisode.episode}` : base;
  })();

  // Tạo schema JSON-LD cho Movie
  const movieSchema = movieData
    ? (() => {
      const baseSchema: any = {
        "@context": "https://schema.org",
        "@type": selectedEpisode ? "TVEpisode" : "Movie",
        "@id": `${canonicalUrl}#${selectedEpisode ? "episode" : "movie"}`,
        name: selectedEpisode
          ? `${movieData.title} - Tập ${selectedEpisode.episode}`
          : movieData.title,
        url: canonicalUrl,
        image: movieData.thumbnail?.url || "",
        genre:
          movieData.category?.map((cat: CategoryEntity) => cat.name) || [],
        inLanguage: "vi",
        datePublished:
          movieData.publishDate || movieData.createdAt
            ? new Date(
              movieData.publishDate || movieData.createdAt!,
            ).toISOString()
            : "2025-09-20",
        dateModified: movieData.updatedAt
          ? new Date(movieData.updatedAt).toISOString()
          : new Date().toISOString(),
        description: selectedEpisode
          ? `${movieData.title} - Tập ${selectedEpisode.episode}. ${movieData.description || movieData.pageDescription || ""}`
          : movieData.description || movieData.pageDescription || "",
        publisher: {
          "@type": "Organization",
          name: "Hoạt Hình Trung Quốc",
          url: "https://hoathinhtrungquoc.top/",
          logo: {
            "@type": "ImageObject",
            url: "https://api.hoathinhtrungquoc.top/uploads/images/logo-hoat-hinh-trung-quoc-top.png",
          },
        },
      };

      // Thêm aggregateRating nếu có
      if (movieData.rating) {
        baseSchema.aggregateRating = {
          "@type": "AggregateRating",
          ratingValue: movieData.rating.rating.toString(),
          ratingCount: movieData.rating.count.toString(),
          bestRating: "5",
          worstRating: "1",
        };
      }

      // Thêm thông tin tập phim nếu có
      if (selectedEpisode) {
        baseSchema.episodeNumber = selectedEpisode.episode;
        baseSchema.partOfSeries = {
          "@type": "TVSeries",
          name: movieData.title,
          url: `https://hoathinhtrungquoc.top/phim/${Array.isArray(router.query.slug) ? router.query.slug[0] : router.query.slug}`,
        };
      }
      if (comments.length > 0) {
        baseSchema.review = comments.slice(0, 3).map((comment) => ({
          "@type": "Review",
          author: {
            "@type": "Person",
            name: comment.authorName,
          },
          datePublished: new Date(comment.createdAt)
            .toISOString()
            .split("T")[0],
          reviewBody: comment.content,
          name: `Đánh giá từ ${comment.authorName}`,
          reviewRating: {
            "@type": "Rating",
            ratingValue: comment?.rating?.toString() || "4.5",
            bestRating: "5",
            worstRating: "1",
          },
        }));
      }
      return baseSchema;
    })()
    : null;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        keywords={[movieData?.mainKeyword]}
        canonical={canonicalUrl}
        ogImage={movieData?.thumbnail?.url}
        jsonLd={movieSchema}
        breadcrumbs={[
          ...(movieData?.category && movieData.category.length > 0
            ? [
              {
                name: movieData.category[0].name,
                url: `https://hoathinhtrungquoc.top/the-loai/${movieData.category[0].url}`,
              },
            ]
            : []),
          { name: movieData?.title || "", url: canonicalUrl || "" },
          ...(selectedEpisode
            ? [
              {
                name: `Tập ${selectedEpisode.episode}`,
                url: canonicalUrl || "",
              },
            ]
            : []),
        ]}
      />
      <Toaster />
      <div className="container-custom py-4 sm:py-8 text-white px-2 sm:px-4">
        {/* INFO SECTION hoặc VIDEO PLAYER */}
        {viewMode === "video" && selectedEpisode ? (
          /* VIDEO PLAYER - Thay thế phần thông tin phim */
          <div className="bg-[#1c1c1c] rounded-xl py-4 sm:py-6 px-3 sm:px-6 mb-4 sm:mb-6 border border-white/5">
            {/* Header với nút quay lại */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleBackToInfo}
                  className="p-2 bg-[#2a2a2a] hover:bg-[#333] rounded-lg transition-colors duration-300 cursor-pointer flex-shrink-0"
                >
                  <FontAwesomeIcon icon={faTimes} className="text-white" />
                </button>
                <p className="text-2xl lg:!text-[24px] font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent line-clamp-2">
                  {movieData?.title}{" "}
                  {movieData?.type === "series"
                    ? `- Tập ${selectedEpisode.episode}`
                    : ""}{" "}
                  | Hoạt Hình Trung Quốc
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-xs sm:text-sm text-white/60 flex items-center gap-2">
                  <span>{movieData?.year}</span>
                  <span>•</span>
                  <span className="px-2 py-1 bg-primary/20 rounded-md text-primary font-medium">
                    {movieData?.quality}
                  </span>
                </div>
              </div>
            </div>

            {/* Video player */}
            <div
              id="video-player-section"
              className="z-[0] relative w-full bg-black rounded-lg sm:rounded-xl overflow-hidden mb-4 shadow-2xl"
            >
              <VideoPlayer
                src={currentVideoSrc}
                className="w-full h-[400px] sm:h-[500px] lg:h-[600px]"
                originArtRef={artPlayerRef}
              />
            </div>

            {/* Server selection và Nút Tập trước/sau */}
            {selectedEpisode.servers && selectedEpisode.servers.length > 0 && (
              <div className="mb-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                  {/* Server selection */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                    <span className="text-white/70 text-sm font-medium">
                      Chọn server:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selectedEpisode.servers.map((server, idx) => (
                        <button
                          key={server.serverName + idx}
                          onClick={() => handleServerChange(idx)}
                          className={`px-3 py-2 rounded-lg text-xs sm:text-sm transition-all duration-300 cursor-pointer font-medium ${selectedServerIndex === idx
                            ? "bg-gradient-to-r from-primary to-accent text-white font-bold shadow-lg shadow-primary/30"
                            : "bg-[#2a2a2a] border border-white/10 hover:border-primary/50 text-white hover:bg-white/10"
                            }`}
                        >
                          {server.serverName || `Server #${idx + 1}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Nút Tập trước / Tập tiếp theo - Chỉ hiển thị cho phim bộ */}
                  {movieData?.type === "series" && movieData.episodes && movieData.episodes.length > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const currentIndex = movieData.episodes.findIndex(
                            (ep) => ep.episode === selectedEpisode.episode
                          );
                          if (currentIndex > 0) {
                            const prevEpisode = movieData.episodes[currentIndex - 1];
                            handleEpisodeClick(prevEpisode);
                          }
                        }}
                        disabled={
                          movieData.episodes.findIndex(
                            (ep) => ep.episode === selectedEpisode.episode
                          ) === 0
                        }
                        className="flex items-center justify-center gap-1 px-3 py-1.5 bg-[#2a2a2a] hover:bg-gradient-to-r hover:from-primary hover:to-accent border border-white/10 hover:border-primary/50 rounded-lg text-white text-xs font-medium transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#2a2a2a] disabled:hover:border-white/10"
                      >
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z" />
                        </svg>
                        <span>Tập trước</span>
                      </button>

                      <button
                        onClick={() => {
                          const currentIndex = movieData.episodes.findIndex(
                            (ep) => ep.episode === selectedEpisode.episode
                          );
                          if (currentIndex < movieData.episodes.length - 1) {
                            const nextEpisode = movieData.episodes[currentIndex + 1];
                            handleEpisodeClick(nextEpisode);
                          }
                        }}
                        disabled={
                          movieData.episodes.findIndex(
                            (ep) => ep.episode === selectedEpisode.episode
                          ) === movieData.episodes.length - 1
                        }
                        className="flex items-center justify-center gap-1 px-3 py-1.5 bg-[#2a2a2a] hover:bg-gradient-to-r hover:from-primary hover:to-accent border border-white/10 hover:border-primary/50 rounded-lg text-white text-xs font-medium transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#2a2a2a] disabled:hover:border-white/10"
                      >
                        <span>Tập tiếp theo</span>
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <span className="text-yellow-400 text-lg">⚠️</span>
                    <p className="text-yellow-100 text-xs sm:text-sm">
                      Lưu ý: Có nhiều server dự phòng bên dưới, hãy thử tất cả
                      server đó nếu thấy giật lag
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* INFO SECTION - Hiển thị thông tin phim bình thường */
          <div className="bg-[#1c1c1c] rounded-xl p-6 mb-6 flex flex-col lg:flex-row lg:items-start gap-6 border border-white/5">
            {/* Poster */}
            <div className="w-full lg:w-auto flex flex-col items-center lg:items-start flex-shrink-0">
              <div className="relative overflow-hidden rounded-lg shadow-xl group mb-4">
                <Image
                  src={
                    movieData?.thumbnail?.url ||
                    "https://hoathinh3d.gg/wp-content/uploads/2023/06/dau-la-dai-luc-2-tuyet-se-duong-mon-8-300x450.jpg"
                  }
                  alt={movieData?.title || ""}
                  width={230}
                  height={345}
                  className="object-cover w-[230px] h-auto group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Nút Xem ngay - Dưới thumbnail */}
              {movieData?.episodes && movieData.episodes.length > 0 && (
                <button
                  onClick={() => {
                    // Lấy tập đầu tiên cho phim bộ, hoặc tập duy nhất cho phim lẻ
                    const firstEpisode = movieData.episodes[0];
                    if (firstEpisode) {
                      handleEpisodeClick(firstEpisode);
                    }
                  }}
                  className="w-[230px] px-6 py-3 bg-gradient-to-r from-primary to-accent hover:from-primary-dark hover:to-accent/80 text-white font-bold text-base rounded-xl transition-all duration-300 cursor-pointer shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 flex items-center justify-center gap-2"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  {movieData?.type === "series" ? "Xem ngay" : "Xem Full"}
                </button>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 space-y-4">
              {/* Tên phim */}
              <div>
                <h1 className="text-2xl lg:text-[24px] font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent leading-tight">
                  {movieData?.title}
                </h1>
              </div>

              {/* Tên khác */}
              <div>
                <p className="text-white/90">
                  {movieData?.origin_name || "N/A"}
                </p>
              </div>

              {/* Mô tả */}
              <div>
                <div className="flex items-start gap-2 mb-2">
                  <span className="text-white/60 text-sm font-medium">
                    Mô tả
                  </span>
                </div>
                <p className="text-white/90 text-[14px]">
                  {movieData?.description || "N/A"}
                </p>
              </div>

              {/* Thể loại */}
              <div>
                <div className="flex items-start gap-2 mb-3">
                  <span className="text-white/60 text-sm font-medium">
                    Thể Loại
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {movieData?.category?.map(
                    (cat: CategoryEntity, i: number) => (
                      <Link
                        key={i}
                        href={`/the-loai/${cat.url}` || "/"}
                        className="px-3 py-1.5 rounded-lg bg-[#2a2a2a] hover:bg-[#333] border border-white/10 hover:border-primary/50 transition-all duration-300 text-sm text-white cursor-pointer"
                      >
                        {cat.name}
                      </Link>
                    ),
                  )}
                </div>
              </div>

              {/* Tập mới nhất / Full */}
              <div>
                <div className="flex items-start gap-2 mb-2">
                  <span className="text-white/60 text-sm font-medium">
                    {movieData?.type === "series"
                      ? "Tập mới nhất"
                      : "Trạng thái"}
                  </span>
                </div>
                <div className="inline-flex items-center p-1 !px-3 rounded-lg bg-primary/20 border border-primary/30">
                  <span className="text-primary text-sm">
                    {movieData?.type === "series"
                      ? movieData?.episodes && movieData.episodes.length > 0
                        ? `Tập ${movieData.episodes[movieData.episodes.length - 1]?.episode || "N/A"} ${movieData?.movieStatus === "complete" ? "- End" : ""}`
                        : "Đang cập nhật"
                      : "Full Vietsub"}
                  </span>
                </div>
              </div>

              {/* Lịch chiếu */}
              {movieData?.airingDays &&
                movieData.airingDays.length > 0 &&
                movieData?.type === "series" && (
                  <div>
                    <div className="flex items-start gap-2 mb-2">
                      <span className="text-white/60 text-sm font-medium">
                        Lịch chiếu
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {movieData.airingDays.map((day) => {
                        const dayLabels: { [key: string]: string } = {
                          "Thứ 2": "Thứ Hai",
                          "Thứ 3": "Thứ Ba",
                          "Thứ 4": "Thứ Tư",
                          "Thứ 5": "Thứ Năm",
                          "Thứ 6": "Thứ Sáu",
                          "Thứ 7": "Thứ Bảy",
                          "Chủ nhật": "Chủ Nhật",
                        };
                        const label = dayLabels[day] || day;
                        return (
                          <button
                            key={day}
                            onClick={() =>
                              router.push(
                                `/lich-chieu?day=${encodeURIComponent(day)}`,
                              )
                            }
                            className={`px-3 py-1.5 rounded-lg border transition-all duration-300 cursor-pointer text-sm bg-[#2a2a2a] border-white/10 hover:border-primary/50 text-white hover:bg-white/10`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

              {/* Thông tin khác */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-white/60 text-sm">⭐</span>
                    <span className="text-white/60 text-sm font-medium">
                      Đánh Giá
                    </span>
                  </div>
                  <div className="flex items-center gap-20">
                    <div className="flex items-center gap-2">
                      <span className="text-yellow-400 font-bold text-xl">
                        {movieData?.rating?.rating?.toFixed(1) || "4.5"}
                      </span>
                      <span className="text-white/60 text-sm">
                        / 5 (
                        {movieData?.rating?.count?.toLocaleString() || "33,876"}{" "}
                        lượt)
                      </span>
                    </div>
                    <button
                      onClick={() => setShowRatingModal(true)}
                      className=" px-4 py-0.5 bg-gradient-to-r from-primary to-accent hover:from-primary-dark hover:to-accent/80 rounded-lg text-white font-medium transition-all duration-300 cursor-pointer shadow-lg shadow-primary/30"
                    >
                      Đánh giá
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Parts selector (Phần) - hiển thị nếu có nhiều phần */}
        {movieData?.parts && movieData.parts.length > 0 && (
          <div className="bg-[#1c1c1c] rounded-xl p-6 mb-6 border border-white/5">
            <div className="flex flex-wrap gap-2">
              {movieData.parts.map((part: MoviePartEntity) => {
                const currentBaseSlug = Array.isArray(router.query.slug)
                  ? String(router.query.slug[0])
                  : String(router.query.slug || movieData?.slug || "");
                const isActive = currentBaseSlug === part.slug;
                const href = `/phim/${part.slug}`;
                return (
                  <Link
                    key={part.slug}
                    href={href}
                    className={`block text-sm text-center rounded-lg py-2.5 px-4 transition-all duration-300 cursor-pointer ${isActive
                      ? "bg-gradient-to-r from-primary to-accent text-white font-bold shadow-lg shadow-primary/30"
                      : "bg-[#2a2a2a] hover:bg-gradient-to-r hover:from-primary-dark hover:to-accent/80 border border-white/10 hover:border-primary/50 text-white hover:scale-105"
                      }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {part.partNumber}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Episode List - Hiển thị cho cả phim bộ và phim lẻ */}
        {movieData.episodes && movieData.episodes.length > 0 && (
          <div className="mb-6">
            <div className="bg-[#1c1c1c] rounded-xl p-6 border border-white/5">
              <div className="flex items-center gap-3 mb-6">
                <p className="!text-[20px]  font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                  {movieData?.type === "series" ? "Danh Sách Tập" : "Xem Phim"}
                </p>
                <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
              </div>
              {/* Container for episodes with fixed height and scroll */}
              <div className="relative max-h-[300px] overflow-y-auto overflow-x-hidden episode-scrollbar">
                <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-2 p-1">
                  {movieData.episodes.map((ep, i) => {
                    const isActive =
                      selectedEpisode && selectedEpisode.episode === ep.episode;
                    return (
                      <button
                        key={i}
                        onClick={() => handleEpisodeClick(ep)}
                        className={`block text-sm text-center rounded-lg py-2.5 transition-all duration-300 cursor-pointer ${isActive
                          ? "bg-gradient-to-r from-primary to-accent text-white font-bold shadow-lg shadow-primary/30"
                          : "bg-[#2a2a2a] hover:bg-gradient-to-r hover:from-primary-dark hover:to-accent/80 border border-white/10 hover:border-primary/50 text-white hover:scale-105"
                          }`}
                      >
                        {movieData?.type === "series" ? ep.episode : "Full"}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Nội dung phim - Luôn hiển thị */}
        <div className="bg-[#1c1c1c] rounded-xl p-6 mb-6 border border-white/5">
          <div className="flex items-center gap-3 mb-6">
            <h3 className="!text-[20px] font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              Nội Dung
            </h3>
            <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
          </div>

          {selectedEpisode && (
            <div className="flex justify-between items-center">
              {" "}
              <h1 className="flex justify-start items-center text-white font-semibold !text-lg">
                {movieData?.title}{" "}
                {movieData?.type === "series"
                  ? `- Tập ${selectedEpisode.episode}`
                  : ""}{" "}
                | Hoạt Hình Trung Quốc
              </h1>
              <div className="flex gap-4">
                <div>
                  <div className="flex items-center gap-20">
                    <div className="flex items-center gap-2">
                      <span className="text-yellow-400 font-bold text-xl">
                        {movieData?.rating?.rating?.toFixed(1) || "4.5"}
                      </span>
                      <span className="text-white/60 text-sm">
                        / 5 (
                        {movieData?.rating?.count?.toLocaleString() || "33,876"}{" "}
                        lượt)
                      </span>
                    </div>
                    <button
                      onClick={() => setShowRatingModal(true)}
                      className=" px-4 py-0.5 bg-gradient-to-r from-primary to-accent hover:from-primary-dark hover:to-accent/80 rounded-lg text-white font-medium transition-all duration-300 cursor-pointer shadow-lg shadow-primary/30"
                    >
                      Đánh giá
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!selectedEpisode && (
            <>
              <article
                className={`text-white/80 leading-relaxed transition-all duration-500 ${showMore
                  ? "max-h-full"
                  : "max-h-[200px] overflow-hidden relative"
                  }`}
              >
                <div
                  id="movie-content"
                  dangerouslySetInnerHTML={{
                    __html:
                      movieData?.content || "Nội dung đang được cập nhật...",
                  }}
                  className="prose prose-invert max-w-none"
                />
                {!showMore && (
                  <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#1c1c1c] to-transparent"></div>
                )}
              </article>
              <div className="mt-6 text-center">
                <button
                  onClick={() => setShowMore(!showMore)}
                  className="px-6 py-3 bg-[#2a2a2a] hover:bg-[#333] border border-primary/30 hover:border-primary/50 rounded-lg text-white font-medium transition-all duration-300 cursor-pointer"
                >
                  {showMore ? "Ẩn bớt..." : "Xem thêm..."}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Comments Section - Luôn hiển thị */}
        <div className="bg-[#1c1c1c] rounded-xl p-6 border border-white/5">
          <div className="flex items-center gap-3 mb-6">
            <h3 className="text-xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              {commentPagination.total > 0
                ? `${commentPagination.total.toLocaleString()} Bình Luận`
                : "Bình Luận"}
            </h3>
            <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
          </div>

          {/* Comment Form */}
          <div className="bg-[#2a2a2a] rounded-xl p-4 mb-6 border border-white/10">
            <div className="flex gap-4 lg:flex-row flex-col">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                👤
              </div>
              <div className="flex-1">
                <form onSubmit={handleSubmitComment} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Tên của bạn..."
                    value={commentForm.authorName}
                    onChange={(e) =>
                      setCommentForm((prev) => ({
                        ...prev,
                        authorName: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2 bg-[#1c1c1c] border border-white/10 rounded-lg text-white placeholder-white/60 focus:outline-none focus:border-primary/50 transition-all duration-300"
                    required
                  />
                  <textarea
                    placeholder="Viết bình luận của bạn..."
                    rows={3}
                    value={commentForm.content}
                    onChange={(e) =>
                      setCommentForm((prev) => ({
                        ...prev,
                        content: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-3 bg-[#1c1c1c] border border-white/10 rounded-lg text-white placeholder-white/60 focus:outline-none focus:border-primary/50 transition-all duration-300 resize-none"
                    required
                  ></textarea>
                  {/* Rating optional - copy from rating modal logic (full/half) */}
                  <div className="flex items-center justify-between">
                    <span className="text-white/70 text-sm">Đánh giá (tùy chọn)</span>
                    <div className="flex items-center gap-1 mb-1">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const fullRating = star;
                        const halfRating = star - 0.5;
                        const isFullActive = fullRating <= (commentForm.rating || 0);
                        const isHalfActive = halfRating <= (commentForm.rating || 0) && (commentForm.rating || 0) < fullRating;
                        return (
                          <div key={star} className="relative group">
                            <button
                              type="button"
                              onClick={(e) => {
                                const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
                                const clickX = e.clientX - rect.left;
                                const width = rect.width;
                                const next = clickX < width / 2 ? halfRating : fullRating;
                                setCommentForm((prev) => ({ ...prev, rating: next }));
                              }}
                              className="relative text-2xl transition-all duration-300 cursor-pointer group"
                              aria-label={`Chọn ${star} sao`}
                            >
                              <span className="text-white/30 group-hover:text-white/50">⭐</span>
                              <span
                                className={`absolute top-0 left-0 transition-all duration-300 ${isHalfActive ? "text-yellow-400 overflow-hidden" : isFullActive ? "text-yellow-400" : "text-transparent"}`}
                                style={isHalfActive ? { width: "50%" } : {}}
                              >
                                ⭐
                              </span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={
                        commentSubmitting ||
                        !commentForm.authorName.trim() ||
                        !commentForm.content.trim()
                      }
                      className="px-6 py-2 bg-gradient-to-r from-primary to-accent hover:from-primary-dark hover:to-accent/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-all duration-300 shadow-lg shadow-primary/30 cursor-pointer"
                    >
                      {commentSubmitting ? "Đang gửi..." : "Bình luận"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Comments List */}
          <div className="space-y-6">
            {false ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-white/60 mt-2">Đang tải bình luận...</p>
              </div>
            ) : comments.length > 0 ? (
              comments.map((comment) => (
                <div key={comment._id} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {comment.authorName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="bg-[#2a2a2a] rounded-xl p-4 border border-white/10">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-semibold text-white">
                          {comment.authorName}
                        </span>
                        <span className="text-white/60 text-sm">
                          {new Date(comment.createdAt).toLocaleDateString(
                            "vi-VN",
                          )}
                        </span>
                        <div className="flex items-center gap-1"></div>
                      </div>
                      {typeof (comment as any).rating !== 'undefined' && (comment as any).rating !== null && (
                        <div className="mb-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span key={star} className={(comment as any).rating >= star ? "text-yellow-400" : "text-white/30"}>★</span>
                          ))}
                          <span className="ml-2 text-white/60 text-xs">{(comment as any).rating}/5</span>
                        </div>
                      )}
                      <p className="text-white/90 leading-relaxed">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-white/60">
                  Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
                </p>
              </div>
            )}
          </div>

          {/* Load More Comments */}
          {commentPagination.totalPages > commentPagination.page && (
            <div className="text-center mt-8">
              <button
                onClick={handleLoadMoreComments}
                disabled={commentLoading}
                className="px-8 py-3 bg-[#2a2a2a] hover:bg-[#333] border border-white/10 hover:border-primary/50 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-all duration-300 cursor-pointer"
              >
                {commentLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Đang tải...
                  </div>
                ) : (
                  `Xem thêm bình luận (${commentPagination.total - comments.length
                  } còn lại)`
                )}
              </button>
            </div>
          )}
        </div>
        {/* Similar Movies Section */}
        <div className="bg-[#1c1c1c] rounded-xl p-6 border border-white/5 mt-6">
          <div className="flex items-center gap-3 mb-6">
            <h3 className="text-xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              Phim Mới Cập Nhật
            </h3>
            <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
          </div>

          {similarMovies.length > 0 ? (
            <Swiper
              modules={[Autoplay]}
              spaceBetween={12}
              slidesPerView={2}
              pagination={false}
              autoplay={{
                delay: 3000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              breakpoints={{
                480: {
                  slidesPerView: 2,
                  spaceBetween: 12,
                },
                640: {
                  slidesPerView: 3,
                  spaceBetween: 12,
                },
                768: {
                  slidesPerView: 4,
                  spaceBetween: 14,
                },
                1200: {
                  slidesPerView: 5,
                  spaceBetween: 16,
                },
                1400: {
                  slidesPerView: 6,
                  spaceBetween: 20,
                },
              }}
              className="similar-movies-swiper"
            >
              {similarMovies.map((movie, index) => (
                <SwiperSlide key={movie._id}>
                  <article className="group cursor-pointer">
                    <Link href={`/phim/${movie.slug}`} className="block">
                      <div className="relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-primary/30 transition-shadow duration-300">

                        { }
                        <div className="relative aspect-[2/3] w-full overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900">
                          <Image
                            src={movie.featuredImage?.url || "https://hoathinh3d.gg/wp-content/uploads/2023/06/dau-la-dai-luc-2-tuyet-se-duong-mon-8-300x450.jpg"}
                            alt={movie.featuredImage?.alt || movie.title}
                            title={movie.featuredImage?.title || movie.title}
                            width={300}
                            height={450}
                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300 ease-out"
                            loading={index > 5 ? "lazy" : "eager"}
                            priority={index <= 5}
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
                            <span className="text-white text-[10px] truncate sm:text-xs font-bold">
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
                        <h3 className="!text-[14px] text-white font-bold truncate mb-1 group-hover:text-primary transition-colors duration-200">
                          {movie.title}
                        </h3>
                        <p className="text-white/60 text-xs truncate mb-1">
                          {movie.origin_name}
                        </p>
                        {/* Rating */}
                        {movie.rating && (
                          <div className="flex items-center gap-1">
                            <svg className="w-3 h-3 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            <span className="text-yellow-400 text-xs font-semibold">
                              {movie.rating.rating.toFixed(1)}
                            </span>
                            <span className="text-white/40 text-[10px]">
                              ({movie.rating.count})
                            </span>
                          </div>
                        )}
                      </div>
                    </Link>
                  </article>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            /* Empty State */
            <div className="text-center py-20">
              {/* Animated Icon */}
              <div className="relative mb-8 animate-fade-in">
                <div className="w-32 h-32 mx-auto relative animate-float">
                  {/* Outer ring with animation */}
                  <div className="absolute inset-0 rounded-full border-4 border-yellow-500/20 animate-pulse animate-glow"></div>
                  <div className="absolute inset-2 rounded-full border-4 border-yellow-400/30 animate-ping"></div>

                  {/* Main icon container */}
                  <div className="absolute inset-4 rounded-full bg-gradient-to-br from-yellow-500/20 to-yellow-400/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
                    <svg
                      className="w-12 h-12 text-yellow-500/70 animate-bounce"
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
                  </div>
                </div>

                {/* Floating particles */}
                <div
                  className="absolute top-0 left-1/4 w-2 h-2 bg-yellow-500/50 rounded-full animate-particle-float"
                  style={{ animationDelay: "0.5s" }}
                ></div>
                <div
                  className="absolute top-8 right-1/4 w-1 h-1 bg-yellow-400/70 rounded-full animate-particle-float"
                  style={{ animationDelay: "1s" }}
                ></div>
                <div
                  className="absolute bottom-4 left-1/3 w-1.5 h-1.5 bg-yellow-500/60 rounded-full animate-particle-float"
                  style={{ animationDelay: "1.5s" }}
                ></div>
                <div
                  className="absolute top-4 right-1/3 w-1 h-1 bg-yellow-400/50 rounded-full animate-particle-float"
                  style={{ animationDelay: "2s" }}
                ></div>
                <div
                  className="absolute bottom-8 right-1/5 w-1.5 h-1.5 bg-yellow-500/40 rounded-full animate-particle-float"
                  style={{ animationDelay: "0.8s" }}
                ></div>
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-600 bg-clip-text text-transparent mb-4">
                Chưa có phim tương tự
              </h3>

              {/* Description */}
              <p className="text-white/70 text-base mb-8 max-w-md mx-auto leading-relaxed">
                Hiện tại chưa có phim tương tự cho bộ phim này. Hãy khám phá thêm các phim khác nhé!
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link
                  href="/"
                  className="group relative px-8 py-4 bg-gradient-to-r from-yellow-500 to-yellow-400 hover:from-yellow-600 hover:to-yellow-500 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-yellow-500/25"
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
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-yellow-400 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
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
                    Xem phim mới
                  </span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1c1c1c] rounded-xl p-6 w-full max-w-md border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                Đánh giá phim
              </h3>
              <button
                onClick={() => {
                  setShowRatingModal(false);
                  setUserRating(0);
                }}
                className="p-2 hover:bg-[#2a2a2a] rounded-lg transition-colors duration-300 cursor-pointer"
              >
                <FontAwesomeIcon icon={faTimes} className="text-white/60" />
              </button>
            </div>

            <div className="text-center mb-6">
              <p className="text-white/80 mb-4">
                Bạn đánh giá phim này bao nhiêu sao?
              </p>
              <div className="flex justify-center gap-1 mb-4">
                {[1, 2, 3, 4, 5].map((star) => {
                  const fullRating = star;
                  const halfRating = star - 0.5;
                  const isFullActive = fullRating <= userRating;
                  const isHalfActive =
                    halfRating <= userRating && userRating < fullRating;

                  return (
                    <div key={star} className="relative group">
                      <button
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const clickX = e.clientX - rect.left;
                          const width = rect.width;

                          // Nếu click vào nửa trái, chọn nửa sao
                          if (clickX < width / 2) {
                            setUserRating(halfRating);
                          } else {
                            // Nếu click vào nửa phải, chọn sao đầy
                            setUserRating(fullRating);
                          }
                        }}
                        className="relative text-3xl transition-all duration-300 cursor-pointer group"
                      >
                        {/* Background sao (luôn hiển thị) */}
                        <span className="text-white/30 group-hover:text-white/50">
                          ⭐
                        </span>

                        {/* Foreground sao (hiển thị theo rating) */}
                        <span
                          className={`absolute top-0 left-0 transition-all duration-300 ${isHalfActive
                            ? "text-yellow-400 overflow-hidden"
                            : isFullActive
                              ? "text-yellow-400"
                              : "text-transparent"
                            }`}
                          style={isHalfActive ? { width: "50%" } : {}}
                        >
                          ⭐
                        </span>

                        {/* Tooltip */}
                        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap z-10 pointer-events-none">
                          {isHalfActive
                            ? `${halfRating} sao`
                            : `${fullRating} sao`}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="mb-2">
                <span className="text-yellow-400 font-bold text-lg">
                  {userRating > 0 ? `${userRating} ⭐` : "Chưa chọn"}
                </span>
              </div>
              <p className="text-white/60 text-sm">
                {userRating === 0
                  ? "Chọn số sao để đánh giá"
                  : userRating <= 1
                    ? "Rất tệ"
                    : userRating <= 2
                      ? "Tệ"
                      : userRating <= 3
                        ? "Bình thường"
                        : userRating <= 4
                          ? "Tốt"
                          : "Rất tốt"}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRatingModal(false);
                  setUserRating(0);
                }}
                className="flex-1 px-4 py-3 bg-[#2a2a2a] hover:bg-[#333] border border-white/10 rounded-lg text-white font-medium transition-all duration-300 cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={handleRateMovie}
                disabled={userRating === 0 || isSubmittingRating}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-primary to-accent hover:from-primary-dark hover:to-accent/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-all duration-300 cursor-pointer shadow-lg shadow-primary/30"
              >
                {isSubmittingRating ? "Đang gửi..." : "Gửi đánh giá"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
