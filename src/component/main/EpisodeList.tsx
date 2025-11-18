"use client";

import React from "react";
import Link from "next/link";

type Episode = {
  episode: string;
  href: string;
};

interface EpisodeListProps {
  episodes: Episode[];
}

const EpisodeList: React.FC<EpisodeListProps> = ({ episodes }) => {
  return (
    <div className="glass rounded-2xl p-6 mb-8">
      {/* Tiêu đề */}
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-xl font-bold gradient-text">Danh sách tập phim</h2>
        <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-accent/50 to-transparent"></div>
      </div>

      {/* Danh sách tập */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
        {episodes.map((ep) => (
          <Link
            key={ep.episode}
            href={ep.href}
            className="
              group
              block 
              text-center 
              glass
              border border-white/10
              hover:border-primary/50
              hover:glow
              transition-all 
              duration-300 
              text-white 
              text-sm 
              font-medium
              px-4 
              py-3 
              rounded-xl 
              w-full
              hover:scale-105
              active:scale-95
            "
          >
            <span className="group-hover:text-primary transition-colors duration-300">
              Tập {ep.episode}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default EpisodeList;
