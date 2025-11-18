import { useRouter } from "next/router";
import { useCallback, useMemo, useState } from "react";
import SeoHead from "@/components/SeoHead";
import Movies from "@/component/main/Movies";
import SidebarWrapper from "@/component/main/SidebarWrapper";
import { useSeoData } from "@/services/seo";

export default function TheLoaiCategory() {
  const router = useRouter();
  const { category } = router.query;
  const [seoMeta, setSeoMeta] = useState<{
    name?: string;
    keyword?: string;
    seoTitle?: string;
    seoDescription?: string;
    canonicalUrl?: string;
  } | null>(null);

  const categorySlug = (Array.isArray(category) ? category[0] : category) as
    | string
    | undefined;

  const filters = useMemo(
    () => ({
      category: categorySlug,
    }),
    [categorySlug],
  );

  // Lấy SEO từ API theo slug category
  const { seoData: apiSeoData } = useSeoData(categorySlug);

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

  const categoryName = seoMeta?.name || getCategoryName(category);

  const articleSchema = apiSeoData
    ? (() => {
        const baseSchema: any = {
          "@context": "https://schema.org",
          "@type": "Article",
          "@id": `https://hoathinhtrungquoc.top/the-loai/${categorySlug}`,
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
        title={seoMeta?.seoTitle || categoryName}
        description={
          seoMeta?.seoDescription ||
          `Xem phim hoạt hình thể loại ${categoryName}.`
        }
        canonical={
          seoMeta?.canonicalUrl
            ? `${typeof window !== "undefined" ? window.location.origin : ""}/the-loai/${seoMeta.canonicalUrl}`
            : typeof window !== "undefined"
              ? window.location.href
              : undefined
        }
        keywords={
          seoMeta?.keyword
            ? seoMeta.keyword
                .split(",")
                .map((k) => k.trim())
                .filter(Boolean)
            : undefined
        }
        jsonLd={articleSchema}
        seoData={apiSeoData}
        breadcrumbs={[
          { name: "Thể loại", url: "https://hoathinhtrungquoc.top/the-loai" },
          {
            name: categoryName,
            url:
              typeof window !== "undefined"
                ? window.location.href
                : `https://hoathinhtrungquoc.top/the-loai/${categorySlug || ""}`,
          },
        ]}
      />

      <div className="min-h-screen bg-[#0a0a0a]">
        <div className="container-custom py-8">
          <SidebarWrapper pageType="movie">
            <Movies
              slug="the-loai"
              filters={filters}
              onCategorySeo={useCallback(
                (
                  seo: {
                    name?: string;
                    keyword?: string;
                    seoTitle?: string;
                    seoDescription?: string;
                    canonicalUrl?: string;
                  } | null,
                ) => {
                  const nextStr = JSON.stringify(seo || {});
                  const currStr = JSON.stringify(seoMeta || {});
                  if (nextStr !== currStr) {
                    setSeoMeta(seo);
                  }
                },
                [seoMeta],
              )}
            />
          </SidebarWrapper>
        </div>
      </div>
    </>
  );
}
