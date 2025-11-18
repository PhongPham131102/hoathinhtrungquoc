import { TrendingMovieEntity } from "@/services/trending";
import TrendingSwiper from "./TrendingSwiper";

interface TrendingSlideProps {
  trendingMovies?: TrendingMovieEntity[];
}

export default function TrendingSlide({
  trendingMovies = [],
}: TrendingSlideProps) {
  return (
    <div className="relative overflow-hidden bg-[#0a0a0a]">
      <div className="text-white py-12 container-custom">
        {/* Tiêu đề */}
        <div className="flex items-center gap-3 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full glass">
              <span className="text-2xl">🔥</span>
            </div>
            <h2 className="!text-[24px] font-bold gradient-text">
              Đang Thịnh Hành
            </h2>
          </div>
          <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
        </div>

        {/* Swiper */}
        {trendingMovies.length > 0 && (
          <TrendingSwiper trending={trendingMovies} />
        )}

        {/* Empty State */}
        {trendingMovies.length === 0 && (
          <div className="glass rounded-2xl p-6 text-center">
            <p className="text-white/60">Không có phim thịnh hành nào</p>
          </div>
        )}
      </div>
    </div>
  );
}
