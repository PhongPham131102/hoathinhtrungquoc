/* eslint-disable react-hooks/rules-of-hooks */
import Movies from "@/component/main/Movies";
import SidebarWrapper from "@/component/main/SidebarWrapper";
import TrendingSlide from "@/component/main/TrendingSlide";
import { trendingService, TrendingMovieEntity } from "@/services/trending";
import { useRouter } from "next/router";
import { GetServerSideProps } from "next";
import { useLayout } from "@/contexts/LayoutContext";
import SeoHead from "@/components/SeoHead";
import { useSeoData } from "@/services/seo";

interface HomeProps {
  trendingMovies: TrendingMovieEntity[];
}

export default function Home({ trendingMovies }: HomeProps) {
  const router = useRouter();
  const slugParam = router.query.slug;
  const slug = Array.isArray(slugParam) ? slugParam[0] : slugParam || "";
  const { header } = useLayout();
  // Lấy query params để tạo filters
  const { type, status, category } = router.query;
  // Lấy SEO từ API cho trang top 10
  const { seoData: apiSeoData } = useSeoData("trang-chu");
  // Tạo schema JSON-LD cho WebSite
  const articleSchema = apiSeoData
    ? (() => {
        const baseSchema: any = {
          "@context": "https://schema.org",
          "@type": "Article",
          "@id": `https://hoathinhtrungquoc.top`,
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
  // Tạo filters object từ query params
  const filters = {
    type: type as "single" | "series" | undefined,
    status: status as "ongoing" | "complete" | undefined,
    category: category as string | undefined,
  };

  return (
    <>
      <SeoHead
        title={header?.title || ""}
        description={header?.description_meta || ""}
        seoTitle={header?.title_seo || ""}
        canonical={
          typeof window !== "undefined" ? window.location.href : undefined
        }
        jsonLd={articleSchema}
        isHome={true}
      />
      <div className="min-h-screen bg-[#0a0a0a]">
        <TrendingSlide trendingMovies={trendingMovies} />

        <div className="container-custom py-8">
          <SidebarWrapper pageType="movie">
            <Movies slug={slug} filters={filters} isHome={true} />
          </SidebarWrapper>
        </div>
      </div>
    </>
  );
}

// SSR: Fetch trending movies on server side
export const getServerSideProps: GetServerSideProps = async () => {
  try {
    const response = await trendingService.getAllTrendingMovies();
    return {
      props: {
        trendingMovies: response.data.data,
      },
    };
  } catch (error) {
    console.error("Failed to fetch trending movies in SSR:", error);
    // Fallback: return empty array if API fails
    return {
      props: {
        trendingMovies: [],
      },
    };
  }
};
