"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import SeoHead from "@/components/SeoHead";
import Hls from "hls.js";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAdjust,
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import VideoPlayerInfo from "@/component/main/VideoPlayerInfo";
import { useRouter } from "next/router";
import { MovieDetailEntity, moviesService } from "@/services/movies";

export default function VideoPlayerPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [movie, setMovie] = useState<MovieDetailEntity | null>(null);
  const [episodeIndex, setEpisodeIndex] = useState<number>(0);
  const [serverIndex, setServerIndex] = useState<number>(0);
  const [darkMode, setDarkMode] = useState(false);

  // Lấy slug phim và số tập từ URL: /xem-hoat-hinh/[slug]/[episode]
  const { slug } = router.query as { slug?: string[] };
  const movieSlug = Array.isArray(slug) ? slug[0] : undefined;
  const episodeFromUrl =
    Array.isArray(slug) && slug[1] ? Number(slug[1]) : undefined;

  useEffect(() => {
    if (!movieSlug) return;
    let isMounted = true;
    (async () => {
      try {
        const data = await moviesService.getMovieDetail(movieSlug);
        if (!isMounted) return;
        setMovie(data);
        // Xác định tập bắt đầu từ URL hoặc mặc định là tập mới nhất
        const eps = data.episodes || [];
        if (eps.length > 0) {
          const idxFromUrl = episodeFromUrl
            ? Math.max(
                0,
                eps.findIndex((e) => Number(e.episode) === episodeFromUrl),
              )
            : eps.length - 1;
          setEpisodeIndex(idxFromUrl === -1 ? eps.length - 1 : idxFromUrl);
          setServerIndex(0);
        }
      } catch (e) {
        console.error(e);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [movieSlug, episodeFromUrl]);

  const currentEpisode = useMemo(
    () => movie?.episodes?.[episodeIndex],
    [movie, episodeIndex],
  );
  const currentServers = currentEpisode?.servers || [];
  const currentSrc = currentServers[serverIndex]?.linkM3u8 || "";

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !currentSrc) return;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = currentSrc;
    } else if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(currentSrc);
      hls.attachMedia(video);
    } else {
      console.error("This browser does not support HLS");
    }
  }, [currentSrc]);

  const goPrev = () => {
    if (!movie) return;
    setEpisodeIndex((prev) => (prev > 0 ? prev - 1 : prev));
    setServerIndex(0);
  };
  const goNext = () => {
    if (!movie) return;
    setEpisodeIndex((prev) =>
      prev < movie.episodes.length - 1 ? prev + 1 : prev,
    );
    setServerIndex(0);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <SeoHead
        title={
          movie
            ? `${movie.name}${currentEpisode ? ` - Tập ${currentEpisode.episode}` : ""}`
            : "Xem hoạt hình"
        }
        description={
          movie
            ? movie.description || movie.pageDescription || movie.name
            : "Xem hoạt hình"
        }
        canonical={
          typeof window !== "undefined" ? window.location.href : undefined
        }
        breadcrumbs={[
          { name: "Xem hoạt hình", url: "https://hoathinhtrungquoc.top" },
          ...(movie
            ? [
                {
                  name: movie.title || movie.name,
                  url:
                    typeof window !== "undefined"
                      ? window.location.href
                      : "https://hoathinhtrungquoc.top",
                },
              ]
            : []),
          ...(movie && currentEpisode
            ? [
                {
                  name: `Tập ${currentEpisode.episode}`,
                  url:
                    typeof window !== "undefined"
                      ? window.location.href
                      : "https://hoathinhtrungquoc.top",
                },
              ]
            : []),
        ]}
      />
      <div className="container-custom py-4 sm:py-8 text-white px-2 sm:px-4">
        {/* Video Player Container */}
        <div className="glass rounded-xl sm:rounded-2xl p-3 sm:p-6 mb-4 sm:mb-6">
          {/* Header: Tên phim + tập hiện tại */}
          {movie && currentEpisode && (
            <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
              <h1 className="text-lg sm:text-xl font-semibold gradient-text line-clamp-2">
                {movie.name} - Tập {currentEpisode.episode}
              </h1>
              <div className="text-xs sm:text-sm text-white/60 flex items-center gap-2">
                <span>{movie.year}</span>
                <span>•</span>
                <span className="px-2 py-1 bg-primary/20 rounded-md text-primary font-medium">
                  {movie.quality}
                </span>
              </div>
            </div>
          )}

          {/* Chọn server */}
          {currentServers.length > 0 && (
            <div className="mb-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <span className="text-white/70 text-sm font-medium">
                Chọn server:
              </span>
              <div className="flex flex-wrap gap-2">
                {currentServers.map((sv, idx) => (
                  <button
                    key={sv.serverName + idx}
                    onClick={() => setServerIndex(idx)}
                    className={`px-3 py-2 rounded-lg text-xs sm:text-sm transition-all duration-300 font-medium ${
                      serverIndex === idx
                        ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/30"
                        : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white border border-white/10"
                    }`}
                  >
                    {sv.serverName || `Server #${idx + 1}`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Warning message */}
          {currentServers.length > 1 && (
            <div className="mb-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <span className="text-yellow-400 text-lg">⚠️</span>
                <p className="text-yellow-100 text-xs sm:text-sm">
                  Lưu ý: Có nhiều server dự phòng bên dưới, hãy thử tất cả
                  server đó nếu thấy giật lag
                </p>
              </div>
            </div>
          )}

          {/* Video responsive (16:9) */}
          <div className="relative w-full pt-[56.25%] bg-black rounded-lg sm:rounded-xl overflow-hidden mb-4 sm:mb-6 shadow-2xl">
            <video
              ref={videoRef}
              controls
              className="absolute top-0 left-0 w-full h-full object-contain"
              playsInline
              preload="metadata"
            />
          </div>

          {/* Danh sách tập nhanh - trong trang xem để chọn nhanh */}
          {movie?.episodes?.length ? (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm sm:text-base text-white/70 font-medium">
                  Chọn tập:
                </span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2">
                {movie.episodes.map((ep, idx) => (
                  <button
                    key={ep.episode + ep.title}
                    onClick={() => {
                      setEpisodeIndex(idx);
                      setServerIndex(0);
                    }}
                    className={`block text-xs sm:text-sm rounded-lg py-2 px-1 transition-all duration-300 font-medium ${
                      idx === episodeIndex
                        ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/30"
                        : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white border border-white/10"
                    }`}
                  >
                    {ep.episode}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Controls */}
          <div className="flex flex-col sm:flex-row justify-center sm:justify-end gap-2 sm:gap-3">
            <button
              className="glass border border-white/10 hover:border-primary/50 hover:glow rounded-lg sm:rounded-xl px-3 py-2 sm:px-4 text-white text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2"
              onClick={goPrev}
              disabled={episodeIndex <= 0}
            >
              <FontAwesomeIcon
                icon={faChevronLeft}
                className="text-xs sm:text-sm"
              />
              <span className="hidden sm:inline">Tập trước</span>
              <span className="sm:hidden">Trước</span>
            </button>

            <button
              className="glass border border-white/10 hover:border-primary/50 hover:glow rounded-lg sm:rounded-xl px-3 py-2 sm:px-4 text-white text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2"
              onClick={goNext}
              disabled={episodeIndex >= (movie?.episodes?.length || 0) - 1}
            >
              <span className="hidden sm:inline">Tập tiếp theo</span>
              <span className="sm:hidden">Tiếp</span>
              <FontAwesomeIcon
                icon={faChevronRight}
                className="text-xs sm:text-sm"
              />
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="glass border border-white/10 hover:border-primary/50 hover:glow rounded-xl px-4 py-2 text-white text-sm font-medium transition-all duration-300 flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faAdjust} />
              <span>{darkMode ? "Bật đèn" : "Tắt đèn"}</span>
            </button>
          </div>
        </div>

        {/* Info section */}
        <VideoPlayerInfo />
      </div>
    </div>
  );
}
