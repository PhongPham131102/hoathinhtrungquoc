"use client";
import { useSidebarData } from "@/hooks/useSidebarData";
import SectionBar from "./SectionBar";

interface SidebarWrapperProps {
  pageType?: "movie" | "news" | "article";
  children: React.ReactNode;
}

export default function SidebarWrapper({
  pageType = "movie",
  children,
}: SidebarWrapperProps) {
  const { position, side, loading } = useSidebarData();

  // Nếu đang loading, hiển thị nội dung chính
  if (loading) {
    return <>{children}</>;
  }

  // Nếu position không tồn tại hoặc position < 0, không hiển thị sidebar
  // position = 0 có nghĩa là hiển thị sidebar
  if (position === undefined || position === null || position < 0) {
    return <>{children}</>;
  }

  // Xác định layout dựa trên side
  const isLeftSide = side === "left";

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Sidebar bên trái */}
      {isLeftSide && (
        <div className="lg:w-3/10 flex-1 lg:flex-[0_0_30%] order-1">
          <SectionBar pageType={pageType} />
        </div>
      )}

      {/* Nội dung chính */}
      <div
        className={`${isLeftSide ? "lg:w-7/10 flex-1 lg:flex-[0_0_70%] order-2" : "lg:w-7/10 flex-1 lg:flex-[0_0_70%] order-1"}`}
      >
        {children}
      </div>

      {/* Sidebar bên phải */}
      {!isLeftSide && (
        <div className="lg:w-3/10 flex-1 lg:flex-[0_0_30%] order-2">
          <SectionBar pageType={pageType} />
        </div>
      )}
    </div>
  );
}
