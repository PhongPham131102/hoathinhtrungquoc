"use client";

import "swiper/css";
import "swiper/css/autoplay";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import Image from "next/image";
import Link from "next/link";
import { TrendingMovieEntity } from "@/services/trending";

interface TrendingSwiperProps {
  trending: TrendingMovieEntity[];
}

export default function TrendingSwiper({ trending }: TrendingSwiperProps) {
  return (
    <div className="trending-slide" style={{ position: "relative" }}>
      <Swiper
        modules={[Autoplay]}
        spaceBetween={16}
        loop={trending.length > 5}
        autoplay={{
          delay: 2000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        speed={800}
        breakpoints={{
          320: { slidesPerView: 2, spaceBetween: 12 },
          640: { slidesPerView: 2.5, spaceBetween: 16 },
          768: { slidesPerView: 3, spaceBetween: 20 },
          1024: { slidesPerView: 4, spaceBetween: 24 },
          1280: { slidesPerView: 5, spaceBetween: 28 },
        }}
        className="!px-0"
      >
        {trending.map((item, index) => (
          <SwiperSlide key={index}>
            <div className="sw-item group">
              {/* Thumbnail với clip-path */}
              <Link
                className="v-thumbnail block relative pt-2"
                href={`/phim/${item.slug}`}
              >
                <div className="mask"></div>
                <div className="relative w-full aspect-[3/4] trending-image-wrapper ">
                  <Image
                    src={item?.image?.url || "/placeholder-image.jpg"}
                    alt={
                      item?.image?.alt ||
                      `Xem Phim ${item.title} Vietsub HD Online`
                    }
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 1280px) 20vw, 240px"
                    loading={index > 5 ? "lazy" : "eager"}
                    priority={index <= 3}
                  />
                </div>
              </Link>

              {/* Info bên dưới */}
              <div className="mt-3 text-center">
                {/* Số thứ tự với gradient đẹp */}
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full glass mb-2 shadow-lg">
                  <span
                    className="text-2xl font-black gradient-text"
                    style={{
                      textShadow: "0 2px 10px rgba(99, 102, 241, 0.5)",
                    }}
                  >
                    {index + 1}
                  </span>
                </div>

                {/* Tiêu đề phim */}
                <h3 className="text-sm font-bold mb-1 px-1 truncate hover:text-primary transition-colors duration-300">
                  <Link
                    href={`/phim/${item.slug}`}
                    title={item.title}
                    className="block"
                  >
                    {item.title}
                  </Link>
                </h3>

                {/* Tên tiếng Anh */}
                <div className="text-xs text-white/60 mb-2 px-1 truncate">
                  {item.origin_name}
                </div>

                {/* Rating với style đẹp */}
                <div className="flex items-center justify-center gap-1.5">
                  <svg className="w-4 h-4 fill-yellow-400" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  <span className="text-sm font-bold text-yellow-400">
                    {item.rating?.average?.toFixed(1) || "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
