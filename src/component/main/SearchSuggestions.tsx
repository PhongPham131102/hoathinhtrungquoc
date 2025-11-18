"use client";

import Image from "next/image";
import Link from "next/link";
import { Film } from "lucide-react";

export interface MovieSuggestion {
  id: string;
  title: string;
  originalTitle: string;
  slug: string;
  image: string;
  year?: number;
  type?: string;
}

interface SearchSuggestionsProps {
  suggestions: MovieSuggestion[];
  isLoading: boolean;
  onSelect: () => void;
  searchQuery?: string;
}

export default function SearchSuggestions({
  suggestions,
  isLoading,
  onSelect,
  searchQuery,
}: SearchSuggestionsProps) {
  if (isLoading) {
    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-[#1a1a1a] rounded-xl border border-white/20 shadow-2xl overflow-hidden z-50">
        <div className="p-4 text-center text-white/60 text-sm">
          <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-white/20 border-t-primary"></div>
          <span className="ml-2">Đang tìm kiếm...</span>
        </div>
      </div>
    );
  }

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-[#1a1a1a] rounded-xl border border-white/20 shadow-2xl overflow-hidden z-50 max-h-[400px] overflow-y-auto">
      <div className="p-2">
        <div className="text-xs text-white/50 px-3 py-2 font-semibold">
          KẾT QUẢ TÌM KIẾM ({suggestions.length})
        </div>
        {suggestions.map((movie) => (
          <Link
            key={movie.id}
            href={`/phim/${movie.slug}`}
            onClick={onSelect}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 transition-colors group"
          >
            {/* Thumbnail */}
            <div className="relative w-12 h-16 flex-shrink-0 rounded-md overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900">
              <Image
                src={movie.image}
                alt={movie.title}
                fill
                className="object-cover"
                sizes="48px"
              />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-white text-sm font-semibold line-clamp-1 group-hover:text-primary transition-colors">
                {movie.title}
              </h4>
              <p className="text-white/60 text-xs line-clamp-1">
                {movie.originalTitle}
              </p>
              {(movie.year || movie.type) && (
                <div className="flex items-center gap-2 mt-1">
                  {movie.year && (
                    <span className="text-white/40 text-xs">{movie.year}</span>
                  )}
                  {movie.type && (
                    <span className="text-primary/80 text-xs">
                      • {movie.type}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Icon */}
            <div className="flex-shrink-0 text-white/30 group-hover:text-primary transition-colors">
              <Film size={16} />
            </div>
          </Link>
        ))}
      </div>

      {/* View all results */}
      <div className="border-t border-white/10 p-2">
        <Link
          href={`/tim-kiem?q=${encodeURIComponent(searchQuery || "")}`}
          onClick={onSelect}
          className="block text-center text-xs text-primary hover:text-accent font-semibold py-2 transition-colors"
        >
          Xem tất cả kết quả →
        </Link>
      </div>
    </div>
  );
}
