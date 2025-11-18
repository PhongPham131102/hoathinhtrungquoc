import {
  Home,
  CalendarDays,
  CheckCircle2,
  Trophy,
  ThumbsUp,
  RefreshCcw,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

// Cấu hình UI cho từng menu item dựa trên label
export interface MenuUIConfig {
  icon?: LucideIcon;
  iconAnimation?: string;
  iconColor?: string;
  gradientColor?: string;
  mobileShortLabel?: string;
  desc?: string;
}

// Map cấu hình UI theo label của menu
export const menuUIConfigMap: Record<string, MenuUIConfig> = {
  "Trang chủ": {
    icon: Home,
    iconAnimation: "group-hover/trangchu:scale-110",
  },
  "Thể loại": {
    // Dropdown không cần icon
  },
  "Phim lẻ": {
    // Không có icon
  },
  "Đang chiếu": {
    icon: RefreshCcw,
    iconAnimation: "group-hover/dangchieu:rotate-180",
    mobileShortLabel: "Đ.Chiếu",
  },
  "Lịch chiếu": {
    icon: CalendarDays,
    iconAnimation: "group-hover/lichchieu:scale-110",
    mobileShortLabel: "L.Chiếu",
  },
  "Hoàn thành": {
    icon: CheckCircle2,
    iconAnimation: "group-hover/hoanthanh:scale-110",
  },
  "Top 10 HHTQ": {
    icon: Trophy,
    iconAnimation: "group-hover/top10:scale-110",
    iconColor: "text-yellow-400",
    mobileShortLabel: "Top 10",
  },
  "Tin tức": {
    // Dropdown
  },
  "Đánh Giá Cao": {
    icon: ThumbsUp,
    iconAnimation: "group-hover/danhgia:scale-110",
    mobileShortLabel: "Đ.Giá",
  },
};

// Cấu hình description cho các thể loại
export const categoryDescriptions: Record<string, string> = {
  "Huyền huyễn": "Thế giới huyền ảo kỳ bí",
  "Xuyên không": "Du hành không gian thời gian",
  "Trùng sinh": "Sống lại từ đầu",
  "Tiên hiệp": "Tu tiên tu chân",
  "Cổ trang": "Bối cảnh cổ đại",
  "Hài hước": "Giải trí vui nhộn",
  "Kiếm hiệp": "Võ lâm giang hồ",
  "Hiện đại": "Bối cảnh đương đại",
  "Review phim": "Đánh giá và nhận xét phim",
  "Reivew nhân vật": "Phân tích nhân vật trong phim",
  "Hoạt hình QQ": "Hoạt hình QQ",
  "HH Kungfu": "Hoạt hình Kungfu",
  "CN Animation": "CN Animation",
};

// Cấu hình đặc biệt cho dropdown
export const dropdownConfig: Record<
  string,
  { gridCols?: number; width?: string }
> = {
  "Thể loại": {
    gridCols: 2,
    width: "w-[340px] md:w-[500px] lg:w-[600px]",
  },
  "Hoàn thành": {
    gridCols: 2,
    width: "w-[340px] md:w-[400px]",
  },
  "Tin tức": {
    gridCols: 2,
    width: "w-[340px] md:w-[500px] lg:w-[600px]",
  },
};
