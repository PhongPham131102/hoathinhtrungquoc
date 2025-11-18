import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { pagesService, type PageEntity } from "@/services/pages";
import SeoHead from "@/components/SeoHead";
import Link from "next/link";
import { useMemo } from "react";
import SidebarWrapper from "@/component/main/SidebarWrapper";

interface DynamicPageProps {
  pageData: PageEntity | null;
  error: string | null;
}

export default function DynamicPage({ pageData, error }: DynamicPageProps) {
  const router = useRouter();

  // Thêm ID vào các thẻ heading trong content (giống blog post)
  const addIdsToHeadings = (htmlContent: string): string => {
    if (!htmlContent) return htmlContent;
    if (typeof window === "undefined") return htmlContent;

    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, "text/html");
      const headings = doc.querySelectorAll("h1, h2, h3, h4, h5, h6");

      headings.forEach((heading) => {
        const text = heading.textContent?.trim() || "";
        if (text) {
          const id = text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .replace(/[^a-z0-9\s]/g, "")
            .trim()
            .replace(/\s+/g, "-");
          heading.setAttribute("id", id);
        }
      });

      return doc.body.innerHTML;
    } catch (error) {
      console.error("Error adding IDs to headings:", error);
      return htmlContent;
    }
  };

  // Xử lý content với ID
  const processedContent = useMemo(() => {
    if (typeof window === "undefined" || !pageData?.content) return pageData?.content || "";
    return addIdsToHeadings(pageData.content);
  }, [pageData?.content]);

  // Error state
  if (error || !pageData) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <SeoHead
          title="Không tìm thấy trang"
          description="Trang không tồn tại hoặc đã bị xóa."
        />
        <div className="text-center">
          <div className="mb-8">
            <div className="w-32 h-32 mx-auto relative">
              <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse"></div>
              <div className="absolute inset-4 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                <svg
                  className="w-12 h-12 text-primary/70"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <h1 className="text-3xl font-bold gradient-text mb-4">
            Không tìm thấy trang
          </h1>
          <p className="text-white/70 text-lg mb-8 max-w-md mx-auto">
            {error || "Trang bạn đang tìm kiếm không tồn tại hoặc đã bị xóa."}
          </p>

          <Link
            href="/"
            className="inline-block px-8 py-3 bg-gradient-to-r from-primary to-accent hover:from-primary-dark hover:to-accent/80 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-primary/25"
          >
            Về Trang Chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <SeoHead
        title={pageData.pageTitle || pageData.title}
        description={pageData.pageDescription}
        keywords={pageData.keywords}
        canonical={pageData.canonicalUrl}
      />

      <div className="container-custom px-4 py-4 md:py-8">
        <SidebarWrapper pageType="article">
          <div className="max-w-4xl mx-auto px-2 md:px-0">
            {/* Breadcrumb */}
            <div className="mb-6 md:mb-8">
              <div className="flex flex-wrap items-center gap-1 md:gap-2 text-xs md:text-sm">
                <Link
                  href="/"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  Trang chủ
                </Link>
                <span className="text-white/50">/</span>
                <span className="text-primary truncate max-w-[200px] md:max-w-none">
                  {pageData.title}
                </span>
              </div>
            </div>

            {/* Page Content with Box Effect */}
            <div className="bg-[#1a1a1a]/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 md:p-8 shadow-lg shadow-black/20">
              <div id="blog-post-content" className="prose prose-invert prose-lg w-full">
                <h1>{pageData.title}</h1>
                <div
                  className="text-white/90 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: processedContent }}
                />
              </div>
            </div>
          </div>
        </SidebarWrapper>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const slug = context.params?.slug;

  if (!slug || !Array.isArray(slug)) {
    return {
      notFound: true,
    };
  }

  try {
    // Lấy slug đầu tiên (ví dụ: /gioi-thieu -> ["gioi-thieu"])
    const pageSlug = slug.join("/");

    const response = await pagesService.getPageBySlug(pageSlug);

    return {
      props: {
        pageData: response.data,
        error: null,
      },
    };
  } catch (error: any) {
    console.error("Error fetching page:", error);

    return {
      redirect: {
        destination: "/404",
        permanent: false, // 302
      },
    };
  }
};
