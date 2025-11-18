import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import { newsService, BlogPostEntity, CategoryEntity } from "@/services/news";
import SidebarWrapper from "@/component/main/SidebarWrapper";
import SeoHead from "@/components/SeoHead";
import { GetServerSideProps } from "next";
import { useSeoData } from "@/services/seo";

type NewsCategoryProps = {
  initialPosts: BlogPostEntity[];
  initialCategory: CategoryEntity | null;
  initialPagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const NewsPage: React.FC<NewsCategoryProps> = ({
  initialPosts,
  initialCategory,
  initialPagination,
}) => {
  const router = useRouter();
  const { slug } = router.query;

  const [blogPosts, setBlogPosts] = useState<BlogPostEntity[]>(
    initialPosts || [],
  );
  const [category, setCategory] = useState<CategoryEntity | null>(
    initialCategory,
  );
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlogPosts = async () => {
      // Handle array slug from [...slug] routing
      const slugString = Array.isArray(slug) ? slug[0] : slug;

      if (!slugString || typeof slugString !== "string") {
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await newsService.getBlogPostsByCategorySlug(
          slugString,
          pagination.page,
          pagination.limit,
        );

        setBlogPosts(response.data.blogPosts);
        setCategory(response.data.category ?? null);
        setPagination(response.data.pagination);
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Có lỗi xảy ra khi tải bài viết";
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogPosts();
  }, [slug, pagination.page, pagination.limit]);

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const truncateContent = (
    content: string | undefined,
    maxLength: number = 150,
  ) => {
    if (!content) return "Không có mô tả";
    const strippedContent = content.replace(/<[^>]*>/g, "");
    return strippedContent.length > maxLength
      ? `${strippedContent.substring(0, maxLength)}...`
      : strippedContent;
  };
  // Lấy SEO từ API cho trang tin tức
  const { seoData: apiSeoData } = useSeoData(slug as string);
  const articleSchema = apiSeoData
    ? (() => {
        const baseSchema: any = {
          "@context": "https://schema.org",
          "@type": "Article",
          "@id": `https://hoathinhtrungquoc.top/tin-tuc/${slug as string}`,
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a]">
        <div className="container-custom py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-white/70">Đang tải bài viết...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a0a]">
        <div className="container-custom py-8">
          <div className="text-center py-16">
            <h1 className="text-2xl font-bold text-white mb-4">
              Có lỗi xảy ra
            </h1>
            <p className="text-white/70 mb-6">{error}</p>
            <Link
              href="/"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-primary to-accent text-white rounded-lg hover:from-primary-dark hover:to-accent/80 transition-all duration-200"
            >
              Quay về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <SeoHead
        title={category ? `Tin tức - ${category.name}` : "Tin tức"}
        description={
          category
            ? `Bài viết trong danh mục ${category.name}`
            : "Tin tức theo danh mục"
        }
        canonical={
          typeof window !== "undefined" ? window.location.href : undefined
        }
        jsonLd={articleSchema}
        breadcrumbs={[
          { name: "Tin tức", url: "https://hoathinhtrungquoc.top/tin-tuc" },
          ...(category
            ? [
                {
                  name: category.name,
                  url:
                    typeof window !== "undefined"
                      ? window.location.href
                      : `https://hoathinhtrungquoc.top/tin-tuc/${category.slug}`,
                },
              ]
            : []),
        ]}
      />
      <div className="container-custom py-8">
        <SidebarWrapper pageType="news">
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm mb-4">
              <Link
                href="/"
                className="text-white/70 hover:text-white transition-colors"
              >
                Trang chủ
              </Link>
              <span className="text-white/50">/</span>
              <Link
                href="/tin-tuc"
                className="text-white/70 hover:text-white transition-colors"
              >
                Tin tức
              </Link>
              {category && (
                <>
                  <span className="text-white/50">/</span>
                  <span className="text-primary">{category.name}</span>
                </>
              )}
            </div>

            <h1 className="text-4xl font-bold text-white mb-2">
              {category ? category.name : "Tin tức"}
            </h1>
            {category && (
              <p className="text-white/70">
                {pagination.total} bài viết trong thể loại {category.name}
              </p>
            )}
          </div>

          {/* Blog Posts Grid */}
          {blogPosts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {blogPosts.map((post) => (
                  <Link
                    key={post._id}
                    href={`/bai-viet/${post.slug}`}
                    className="block group"
                  >
                    <div className="bg-[#252525] border border-white/5 rounded-xl overflow-hidden transition-all duration-200 hover:border-primary/30 hover:shadow-md hover:scale-[1.01]">
                      {/* Featured Image */}
                      <div className="relative aspect-[16/9] overflow-hidden">
                        <Image
                          src={
                            post.featuredImage?.url || "/placeholder-image.jpg"
                          }
                          alt={post.featuredImage?.alt || post.title}
                          width={800}
                          height={450}
                          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                          className="object-cover w-full h-full"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                      </div>

                      {/* Content */}
                      <div className="p-6">
                        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {post.title}
                        </h3>

                        <p className="text-white/60 text-sm mb-4 line-clamp-3">
                          {truncateContent(post.pageDescription)}
                        </p>

                        {/* Categories */}
                        {post.category && post.category.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-4">
                            {post.category.slice(0, 2).map((cat) => (
                              <Link
                                key={cat._id}
                                href={`/tin-tuc/${cat.slug}`}
                                className="px-2 py-1 bg-primary/20 text-primary rounded-full text-xs"
                              >
                                #{cat.name}
                              </Link>
                            ))}
                            {post.category.length > 2 && (
                              <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs">
                                +{post.category.length - 2}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Meta Info */}
                        <div className="flex items-center gap-2 text-xs text-white/60 mt-2">
                          <span className="truncate max-w-[40%]">
                            {post.author?.name || "Ẩn danh"}
                          </span>
                          <span className="text-white/30">•</span>
                          <span className="whitespace-nowrap">
                            {formatDate(post.createdAt)}
                          </span>
                          <span className="ml-auto flex items-center gap-1 whitespace-nowrap">
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
                            <span>{post.viewCount || 0}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex justify-center items-center gap-1 sm:gap-2 mt-8">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                    className="px-2 py-2 sm:px-4 sm:py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-xs sm:text-sm"
                  >
                    <span className="hidden sm:inline">Trước</span>
                    <span className="sm:hidden">‹</span>
                  </button>

                  <div className="flex gap-0.5 sm:gap-1 overflow-x-auto max-w-full">
                    {Array.from(
                      { length: pagination.totalPages },
                      (_, i) => i + 1,
                    ).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-2 py-2 sm:px-3 sm:py-2 rounded-lg transition-all duration-200 text-xs sm:text-sm flex-shrink-0 ${
                          page === pagination.page
                            ? "bg-gradient-to-r from-primary to-accent text-white"
                            : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages}
                    className="px-2 py-2 sm:px-4 sm:py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-xs sm:text-sm"
                  >
                    <span className="hidden sm:inline">Sau</span>
                    <span className="sm:hidden">›</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <h2 className="text-2xl font-bold text-white mb-4">
                Không có bài viết nào
              </h2>
              <p className="text-white/70">
                Hiện tại chưa có bài viết nào trong thể loại này.
              </p>
            </div>
          )}
        </SidebarWrapper>
      </div>
    </div>
  );
};

export const getServerSideProps: GetServerSideProps<NewsCategoryProps> = async (
  ctx,
) => {
  try {
    const slugParam = ctx.params?.slug;
    const slugString = Array.isArray(slugParam) ? slugParam[0] : slugParam;
    if (!slugString || typeof slugString !== "string") {
      return {
        props: {
          initialPosts: [],
          initialCategory: null,
          initialPagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
        },
      };
    }
    const response = await newsService.getBlogPostsByCategorySlug(
      slugString,
      1,
      10,
    );
    return {
      props: {
        initialPosts: response.data.blogPosts || [],
        initialCategory: response.data.category || null,
        initialPagination: response.data.pagination || {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        },
      },
    };
  } catch (e) {
    return {
      props: {
        initialPosts: [],
        initialCategory: null,
        initialPagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
      },
    };
  }
};

export default NewsPage;
