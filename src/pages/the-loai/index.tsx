import { useRouter } from "next/router";
import Head from "next/head";
import SeoHead from "@/components/SeoHead";
import Movies from "@/component/main/Movies";
import SidebarWrapper from "@/component/main/SidebarWrapper";
import { useSeoData } from "@/services/seo";

export default function TheLoai() {
  const router = useRouter();
  const { category } = router.query;

  // Nếu không có query, chuyển hướng sang trang chủ thể loại hoặc 404 tuỳ ý
  // Giữ backward compatibility: nếu có `?category=...` thì redirect sang `/the-loai/[slug]`
  if (typeof window !== "undefined" && category) {
    const slug = Array.isArray(category) ? category[0] : category;
    const newPath = `/the-loai/${slug}`;
    if (window.location.pathname !== newPath) {
      router.replace(newPath);
    }
  }

  // Tạo filters object từ query params (fallback nếu SSR đang render)
  const filters = {
    category: category as string | undefined,
  };

  // Lấy tên category để hiển thị title
  const getCategoryName = (categorySlug: string | string[] | undefined) => {
    if (!categorySlug) return "Thể Loại";

    const slug = Array.isArray(categorySlug) ? categorySlug[0] : categorySlug;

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

    return categoryNames[slug] || "Thể Loại";
  };

  const categoryName = getCategoryName(category);
  const { seoData: apiSeoData } = useSeoData("the-loai");
  const articleSchema = apiSeoData
    ? (() => {
        const baseSchema: any = {
          "@context": "https://schema.org",
          "@type": "Article",
          "@id": `https://hoathinhtrungquoc.top/the-loai`,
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
        title={categoryName}
        description={`Xem phim hoạt hình thể loại ${categoryName}.`}
        canonical={
          typeof window !== "undefined" ? window.location.href : undefined
        }
        jsonLd={articleSchema}
        breadcrumbs={[
          {
            name: "Thể loại",
            url:
              typeof window !== "undefined"
                ? window.location.href
                : "https://hoathinhtrungquoc.top/the-loai",
          },
        ]}
      />
      <Head>
        <title>{categoryName} - HoatHinh3D</title>
        <meta
          name="description"
          content={`Xem phim hoạt hình thể loại ${categoryName} tại HoatHinh3D. Chất lượng HD, Vietsub, Thuyết minh đầy đủ.`}
        />
        <meta
          name="keywords"
          content={`phim ${categoryName.toLowerCase()}, phim hoạt hình, anime, vietsub, thuyết minh, HD`}
        />
        <meta property="og:title" content={`${categoryName} - HoatHinh3D`} />
        <meta
          property="og:description"
          content={`Xem phim hoạt hình thể loại ${categoryName}`}
        />
        <meta property="og:type" content="website" />
      </Head>

      <div className="min-h-screen bg-[#0a0a0a]">
        <div className="container-custom py-8">
          <SidebarWrapper pageType="movie">
            <Movies slug="the-loai" filters={filters} />
          </SidebarWrapper>
        </div>
      </div>
    </>
  );
}
