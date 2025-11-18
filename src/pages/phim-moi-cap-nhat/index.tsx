import { useRouter } from "next/router";
import Head from "next/head";
import SeoHead from "@/components/SeoHead";
import Movies from "@/component/main/Movies";
import SidebarWrapper from "@/component/main/SidebarWrapper";

export default function PhimMoiCapNhat() {
  const router = useRouter();
  const { search, q, type, status, category } = router.query;

  // Tạo filters object từ query params
  const filters = {
    type: type as "single" | "series" | undefined,
    status: status as "ongoing" | "complete" | undefined,
    category: category as string | undefined,
    search: (search || q) as string | undefined,
  };

  // Tạo title dựa trên query params
  const getPageTitle = () => {
    const searchTerm = search || q;
    if (searchTerm) {
      return `Kết quả tìm kiếm: "${searchTerm}"`;
    }
    if (category) {
      const categoryNames: Record<string, string> = {
        "huyen-huyen": "Huyền Huyễn",
        "xuyen-khong": "Xuyên Không",
        "trung-sinh": "Trùng Sinh",
        "tien-hiep": "Tiên Hiệp",
        "co-trang": "Cổ Trang",
        "hai-huoc": "Hài Hước",
        "kiem-hiep": "Kiếm Hiệp",
        "hien-dai": "Hiện Đại",
      };
      return `Thể loại: ${categoryNames[category as string] || category}`;
    }
    return "Phim Mới Cập Nhật";
  };

  const pageTitle = getPageTitle();

  return (
    <>
      <SeoHead
        title={pageTitle}
        description="Phim hoạt hình mới cập nhật mỗi ngày, xem miễn phí chất lượng cao."
        canonical={
          typeof window !== "undefined" ? window.location.href : undefined
        }
      />
      <Head>
        <title>{pageTitle} - HoatHinh3D</title>
        <meta
          name="description"
          content={`Xem những bộ phim hoạt hình mới nhất được cập nhật hàng ngày tại HoatHinh3D. Chất lượng HD, Vietsub, Thuyết minh đầy đủ.`}
        />
        <meta
          name="keywords"
          content="phim mới, phim hoạt hình, anime, vietsub, thuyết minh, HD"
        />
        <meta property="og:title" content={`${pageTitle} - HoatHinh3D`} />
        <meta
          property="og:description"
          content="Xem những bộ phim hoạt hình mới nhất được cập nhật hàng ngày"
        />
        <meta property="og:type" content="website" />
      </Head>

      <div className="min-h-screen bg-[#0a0a0a]">
        <div className="container-custom py-8">
          <SidebarWrapper pageType="movie">
            <Movies
              slug={search || q ? "tim-kiem" : "phim-moi-cap-nhat"}
              filters={filters}
            />
          </SidebarWrapper>
        </div>
      </div>
    </>
  );
}
