"use client";

import {
  faServer,
  faInfoCircle,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { useState } from "react";

const movies = [
  {
    href: "/phim/tien-nghich",
    label: "Phần Chính",
    active: true,
  },
  {
    href: "/phim/tien-nghich-than-lam-chi-chien",
    label: "Movie Thần Lâm Chi Chiến",
    active: false,
  },
];

const servers = [
  { id: 1, label: "VIP 1" },
  { id: 2, label: "VIP 2" },
  { id: 3, label: "VIP 3" },
];

export default function VideoPlayerInfo() {
  const [activeServer, setActiveServer] = useState<number | null>(null);

  return (
    <div className="space-y-6">
      {/* --- DANH SÁCH PHẦN PHIM --- */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <h3 className="text-lg font-bold gradient-text">Phần phim</h3>
          <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
        </div>

        <div className="flex flex-wrap gap-3">
          {movies.map((item, idx) => (
            <Link
              key={idx}
              href={item.href}
              className={`px-4 py-2 text-sm rounded-xl text-white transition-all duration-300 ${
                item.active
                  ? "glass border border-primary/50 glow"
                  : "glass border border-white/10 hover:border-primary/30 hover:glow"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {/* --- LƯU Ý --- */}
      <div className="glass rounded-2xl p-4 border border-yellow-500/20">
        <p className="text-sm text-yellow-400 flex items-center gap-2">
          <span className="text-lg">⚠️</span>
          Lưu ý: Có nhiều server dự phòng bên dưới, hãy thử tất cả server đó nếu
          thấy giật lag
        </p>
      </div>

      {/* --- TÌM TẬP NHANH --- */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <h3 className="text-lg font-bold gradient-text">Tìm tập nhanh</h3>
          <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
        </div>
        <input
          id="keyword-ep"
          name="q"
          type="text"
          placeholder="Nhập số tập..."
          className="block w-full max-w-[300px] px-4 py-3 rounded-xl glass border border-white/10 focus:border-primary/50 focus:outline-none text-white placeholder-white/50 transition-all duration-300"
        />
      </div>

      {/* --- DANH SÁCH SERVER --- */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <h3 className="text-lg font-bold gradient-text">Chọn server</h3>
          <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {servers.map((sv) => (
            <button
              key={sv.id}
              onClick={() => setActiveServer(sv.id)}
              className={`px-6 py-3 rounded-xl text-white font-medium transition-all duration-300 ${
                activeServer === sv.id
                  ? "glass border border-primary/50 glow"
                  : "glass border border-white/10 hover:border-primary/30 hover:glow"
              }`}
            >
              {sv.label}
            </button>
          ))}
        </div>

        {/* --- SERVER: VIỆT SUB --- */}
        <div className="mt-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="glass rounded-xl px-4 py-2 border border-primary/30">
              <div className="flex items-center gap-2 text-primary font-bold">
                <FontAwesomeIcon icon={faServer} />
                <span>Việt Sub</span>
              </div>
            </div>
          </div>
          <div className="glass rounded-xl p-4 max-h-[300px] overflow-y-auto">
            <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-2">
              {Array.from({ length: 72 }, (_, i) => (
                <a
                  key={i}
                  href={`#tap-${i + 95}`}
                  className="block glass border border-white/10 hover:border-primary/50 hover:glow text-white text-xs text-center rounded-lg py-2 hover:scale-105 transition-all duration-300"
                >
                  {i + 95}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* --- SERVER: THUYẾT MINH --- */}
        <div className="mt-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="glass rounded-xl px-4 py-2 border border-secondary/30">
              <div className="flex items-center gap-2 text-secondary font-bold">
                <FontAwesomeIcon icon={faServer} />
                <span>Thuyết Minh</span>
              </div>
            </div>
          </div>
          <div className="glass rounded-xl p-4 max-h-[300px] overflow-y-auto">
            <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-2">
              {Array.from({ length: 16 }, (_, i) => (
                <a
                  key={i}
                  href={`#tap-${i + 128}`}
                  className="block glass border border-white/10 hover:border-secondary/50 hover:glow text-white text-xs text-center rounded-lg py-2 hover:scale-105 transition-all duration-300"
                >
                  {i + 128}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* --- LỊCH CHIẾU --- */}
      <div className="glass rounded-2xl p-6 border border-secondary/20">
        <div className="flex items-center gap-3 mb-4">
          <h3 className="text-lg font-bold gradient-text">Lịch chiếu</h3>
          <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
        </div>
        <p className="text-white/80 text-sm leading-relaxed">
          <strong className="text-white">
            Lịch chiếu vào trưa{" "}
            <Link
              href="/lich-chieu"
              className="text-secondary hover:text-secondary/80 transition-colors"
            >
              Thứ 7
            </Link>
            , chiếu sớm lúc <span className="text-secondary">18:00</span> Thứ 6
          </strong>
        </p>
      </div>

      {/* --- THÔNG TIN PHIM & ĐÁNH GIÁ --- */}
      <div className="glass rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex-1">
            <h1 className="text-lg font-medium text-white leading-tight flex items-center gap-2">
              <FontAwesomeIcon icon={faInfoCircle} className="text-primary" />
              <a href="#" className="hover:text-primary transition-colors">
                Đấu Phá Thương Khung Phần 5 Tập 1 Việt Sub | HH3D
              </a>
            </h1>
          </div>

          <div className="glass rounded-xl p-4 border border-white/10">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex items-center text-white">
                <FontAwesomeIcon
                  icon={faStar}
                  className="text-yellow-400 text-lg mr-2"
                />
                <span className="font-bold text-lg">4.03</span>
                <span className="mx-2 text-white/60">/</span>
                <span className="text-white/60">5</span>
                <span className="text-sm ml-3 text-white/60">
                  (40.497 lượt)
                </span>
              </div>
              <button className="glass border border-primary/50 hover:glow rounded-xl px-4 py-2 text-white font-semibold text-sm transition-all duration-300">
                Đánh giá
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
