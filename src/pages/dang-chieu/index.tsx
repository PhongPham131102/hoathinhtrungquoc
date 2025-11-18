import { useRouter } from "next/router";
import Head from "next/head";
import SeoHead from "@/components/SeoHead";
import Movies from "@/component/main/Movies";
import SidebarWrapper from "@/component/main/SidebarWrapper";
import { useSeoData } from "@/services/seo";

export default function DangChieu() {
  const router = useRouter();
  const { search, q, type, category } = router.query;

  // Tạo filters object từ query params với status="ongoing" để chỉ hiển thị phim đang chiếu
  const filters = {
    type: type as "single" | "series" | undefined,
    movieStatus: "ongoing" as const, // Chỉ hiển thị phim đang chiếu
    category: category as string | undefined,
    search: (search || q) as string | undefined,
  };

  // Tạo title dựa trên query params
  const getPageTitle = () => {
    const searchTerm = search || q;
    if (searchTerm) {
      return `Kết quả tìm kiếm phim đang chiếu: "${searchTerm}"`;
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
      return `Phim đang chiếu ${categoryNames[category as string] || category}`;
    }
    if (type === "single") {
      return "Phim Lẻ Đang Chiếu";
    }
    if (type === "series") {
      return "Phim Bộ Đang Chiếu";
    }
    return "Phim Đang Chiếu";
  };

  const pageTitle = getPageTitle();
  // Lấy SEO từ API cho trang đang chiếu
  const { seoData: apiSeoData } = useSeoData("dang-chieu");
  const articleSchema = apiSeoData
    ? (() => {
        const baseSchema: any = {
          "@context": "https://schema.org",
          "@type": "Article",
          "@id": `https://hoathinhtrungquoc.top/dang-chieu`,
          headline: apiSeoData.seo?.seoTitle || "",
          keywords:
            apiSeoData.seo?.keyword ||
            "hoathinhtrungquoctop, hoạt hình trung quốc, hoạt hình 3d trung quốc, hh3d, hoạt hình 3d, hh3dtq, hoathinh3dtrungquoc",
          description:
            apiSeoData.seo?.seoDescription ||
            "Hoathinhtrungquoc.top - Tuyển tập những bộ phim hoạt hình Trung Quốc 3D vietsub mới nhất, xem phim nhanh, miễn phí với chất lượng HD",
          name: apiSeoData.seo?.seoTitle || "",
          inLanguage: "vi",
          publisher: {
            "@type": "Organization",
            "@id": "https://hoathinhtrungquoc.top/#organization",
            name: "Hoạt Hình Trung Quốc",
            url: "https://hoathinhtrungquoc.top",
            logo: {
              "@type": "ImageObject",
              "@id":
                "https://api.hoathinhtrungquoc.top/uploads/images/logo-hoat-hinh-trung-quoc-top.png",
              url: "https://api.hoathinhtrungquoc.top/uploads/images/logo-hoat-hinh-trung-quoc-top.png",
              caption: "Hoạt Hình Trung Quốc",
            },
          },
          isPartOf: {
            "@type": "WebPage",
            "@id": "https://hoathinhtrungquoc.top/#webpage",
            url: "https://hoathinhtrungquoc.top/",
            name: "Hoạt Hình Trung Quốc - Xem Phim Hoạt Hình 3D | HH3D",
            inLanguage: "vi",
          },
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": "https://hoathinhtrungquoc.top/#webpage",
          },
          about: {
            "@type": "Organization",
            "@id": "https://hoathinhtrungquoc.top/#organization",
            name: "Hoạt Hình Trung Quốc",
          },
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate:
                "https://hoathinhtrungquoc.top/tim-kiem?q={search_term_string}",
            },
            "query-input": {
              "@type": "PropertyValueSpecification",
              valueRequired: "http://schema.org/True",
              valueName: "search_term_string",
            },
          },
        };
        return baseSchema;
      })()
    : null;
  return (
    <>
      <SeoHead
        title={pageTitle}
        description="Xem phim hoạt hình đang chiếu, cập nhật tập mới hàng tuần."
        canonical={
          typeof window !== "undefined" ? window.location.href : undefined
        }
        jsonLd={articleSchema}
        seoData={apiSeoData}
        breadcrumbs={[
          {
            name: "Đang chiếu",
            url:
              typeof window !== "undefined"
                ? window.location.href
                : "https://hoathinhtrungquoc.top/dang-chieu",
          },
        ]}
      />

      <div className="min-h-screen bg-[#0a0a0a]">
        <div className="container-custom py-8">
          <SidebarWrapper pageType="movie">
            <Movies
              slug={search || q ? "tim-kiem" : "dang-chieu"}
              filters={filters}
            />
          </SidebarWrapper>
        </div>
      </div>
    </>
  );
}
