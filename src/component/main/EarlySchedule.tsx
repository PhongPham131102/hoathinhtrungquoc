"use client";

import Image from "next/image";
import Link from "next/link";
import { ScheduleResponse } from "@/services/schedule";

interface EarlyScheduleProps {
  scheduleData: ScheduleResponse;
  activeDay: string;
}

export default function EarlySchedule({
  scheduleData,
  activeDay,
}: EarlyScheduleProps) {
  // Get movies for active day
  const currentDayMovies = scheduleData?.data?.[activeDay] || [];

  return (
    <div className="space-y-6">
      {/* Current Day Schedule */}
      <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl overflow-hidden">
        {/* Day Header */}
        <div className="bg-gradient-to-r from-primary/20 to-accent/20 border-b border-white/10 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold gradient-text uppercase tracking-wide">
              Lịch chiếu phim hoạt hình {activeDay.toLowerCase()}
            </h2>
            <p className="text-sm text-primary hover:text-accent transition-colors font-medium opacity-0">
              Xem thêm →
            </p>
          </div>
        </div>

        {/* Danh sách - Original Design */}
        <div
          className="
            grid
            grid-cols-1
            sm:grid-cols-2
            md:grid-cols-3
            lg:grid-cols-4
            gap-[10px] sm:gap-[15px]
            p-4
          "
        >
          {currentDayMovies.length > 0 ? (
            currentDayMovies.map((movie) => (
              <Link
                key={movie._id}
                href={`/phim/${movie.slug}`}
                className="
                  flex 
                  flex-col sm:flex-row
                  items-start sm:items-center
                  gap-[10px] sm:gap-[12px]
                  p-[10px] sm:p-[12px]
                  rounded-[8px]
                  border border-[#333]
                  bg-[#1e1e1e]
                  text-white
                  no-underline
                  hover:bg-[#252525]
                  transition-all duration-300
                "
              >
                {/* Poster */}
                <div className="relative flex-shrink-0">
                  <Image
                    src={movie.image.url}
                    alt={movie.image.alt || movie.title}
                    width={90}
                    height={120}
                    className="
                      w-[100%] sm:w-[80px] md:w-[90px]
                      h-[150px] sm:h-[100px] md:h-[120px]
                      object-cover rounded-[6px]
                    "
                  />
                </div>

                {/* Nội dung */}
                <div className="flex flex-col flex-1 items-start">
                  <h3 className="text-[14px] sm:text-[15px] font-semibold leading-[1.4] line-clamp-2">
                    {movie.title}
                  </h3>
                  <div className="flex items-center gap-[5px] text-[13px] text-[#00c6ff] mt-[6px]">
                    <i className="fas fa-film"></i>
                    <span>
                      {movie.current_episode
                        ? `Tập ${movie.current_episode}`
                        : movie.origin_name}
                    </span>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="text-4xl mb-4">📅</div>
              <h3 className="text-xl font-bold text-white mb-2">
                Không có lịch chiếu
              </h3>
              <p className="text-white/60">
                Hiện tại chưa có phim nào được lên lịch cho {activeDay}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
