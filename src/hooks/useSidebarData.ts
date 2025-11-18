"use client";

import { useState, useEffect } from "react";
import { sidebarService, SidebarMovieEntity } from "@/services/sidebar";

// Cache toàn cục
let globalCache: {
  films: { [key: string]: SidebarMovieEntity[] };
  posts: any[];
  position: number;
  side: "left" | "right";
  loaded: boolean;
  timestamp: number;
} = {
  films: {},
  posts: [],
  position: 0,
  side: "right",
  loaded: false,
  timestamp: 0,
};

// Cache duration: 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;

export function useSidebarData() {
  const [films, setFilms] = useState<SidebarMovieEntity[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [position, setPosition] = useState<number>(0);
  const [side, setSide] = useState<"left" | "right">("right");
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState("day");

  useEffect(() => {
    const fetchData = async () => {
      const now = Date.now();

      // Kiểm tra cache có còn hợp lệ không
      const isCacheValid =
        globalCache.loaded && now - globalCache.timestamp < CACHE_DURATION;

      if (isCacheValid) {
        setFilms(globalCache.films[active] || []);
        setPosts(globalCache.posts);
        setPosition(globalCache.position);
        setSide(globalCache.side);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Fetch tất cả dữ liệu song song
        const [dayData, monthData, weekData, allData, postsData, positionData] =
          await Promise.all([
            sidebarService.getSidebarMoviesByPeriod("day"),
            sidebarService.getSidebarMoviesByPeriod("month"),
            sidebarService.getSidebarMoviesByPeriod("week"),
            sidebarService.getSidebarMoviesByPeriod("all"),
            sidebarService.getSidebarPosts(),
            sidebarService.getSidebarPosition(),
          ]);

        // Cập nhật cache
        globalCache = {
          films: {
            day: dayData,
            month: monthData,
            week: weekData,
            all: allData,
          },
          posts: postsData,
          position: positionData.position,
          side: positionData.side,
          loaded: true,
          timestamp: now,
        };

        // Set dữ liệu hiện tại
        setFilms(globalCache.films[active] || []);
        setPosts(globalCache.posts);
        setPosition(globalCache.position);
        setSide(globalCache.side);
      } catch (error) {
        console.error("Failed to fetch sidebar data:", error);
        setFilms([]);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []); // Chỉ chạy 1 lần khi mount

  // Thay đổi dữ liệu hiển thị khi active thay đổi
  useEffect(() => {
    if (globalCache.loaded && globalCache.films[active]) {
      setFilms(globalCache.films[active]);
    }
  }, [active]);

  // Function để clear cache (nếu cần)
  const clearCache = () => {
    globalCache = {
      films: {},
      posts: [],
      position: 0,
      side: "right",
      loaded: false,
      timestamp: 0,
    };
  };

  return {
    films,
    posts,
    position,
    side,
    loading,
    active,
    setActive,
    clearCache,
  };
}
