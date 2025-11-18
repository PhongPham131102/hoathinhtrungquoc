import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { newsService, BlogPostEntity } from "@/services/news";
import SeoHead from "@/components/SeoHead";
import SidebarWrapper from "@/component/main/SidebarWrapper";
import { useSeoData } from "@/services/seo";
import { GetServerSideProps } from "next";

type NewsAllProps = {
  initialPosts: BlogPostEntity[];
  initialTotalPages: number;
};

export default function NewsAllPage({
  initialPosts,
  initialTotalPages,
}: NewsAllProps) {
  const [posts, setPosts] = useState<BlogPostEntity[]>(initialPosts);
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await newsService.getPublicBlogPosts(page, limit);
        if (!isMounted) return;
        setPosts(res.data.blogPosts);
        setTotalPages(res.data.pagination.totalPages);
      } catch (error) {
        console.error("Error fetching public blog posts:", error);
        setError("Không thể tải danh sách tin tức");
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [page, limit]);

  // Lấy SEO từ API cho trang tin tức
  const { seoData: apiSeoData } = useSeoData("tin-tuc");
  const articleSchema = apiSeoData
    ? (() => {
        const baseSchema: any = {
          "@context": "https://schema.org",
          "@type": "Article",
          "@id": `https://hoathinhtrungquoc.top/tin-tuc`,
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
    <div className="min-h-screen bg-[#0a0a0a]">
      <SeoHead
        title="Tin tức mới nhất"
        description="Cập nhật tin tức, bài viết mới nhất về hoạt hình, review, tổng hợp."
        canonical={
          typeof window !== "undefined" ? window.location.href : undefined
        }
        seoData={apiSeoData}
        jsonLd={articleSchema}
        breadcrumbs={[
          { name: "Tin tức", url: "https://hoathinhtrungquoc.top/tin-tuc" },
        ]}
      />
      <div className="container-custom py-8">
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm mb-3">
            <Link
              href="/"
              className="text-white/70 hover:text-white transition-colors"
            >
              Trang chủ
            </Link>
            <span className="text-white/50">/</span>
            <span className="text-primary">Tin tức</span>
          </div>
          <h1 className="text-3xl font-bold text-white">Tin tức</h1>
          <p className="text-white/70">Tất cả bài viết mới nhất</p>
        </div>

        <SidebarWrapper pageType="news">
          {loading ? (
            <div className="flex items-center justify-center min-h-[300px]">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
            </div>
          ) : error ? (
            <div className="text-center text-white/80 py-16">{error}</div>
          ) : posts.length === 0 ? (
            <div className="text-center text-white/80 py-16">
              Chưa có bài viết
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map((post) => (
                  <Link
                    key={post._id}
                    href={`/bai-viet/${post.slug}`}
                    className="block group"
                  >
                    <div className="bg-[#252525] border border-white/5 rounded-xl overflow-hidden transition-all duration-200 hover:border-primary/30 hover:shadow-md hover:scale-[1.01]">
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
                      <div className="p-6">
                        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-white/60 text-sm line-clamp-3">
                          {post.pageDescription}
                        </p>
                        {post.category && post.category.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-3">
                            {post.category.slice(0, 2).map((cat) => (
                              <span className="px-2 py-1 bg-primary/20 text-primary rounded-full text-xs">
                                #{cat.name}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="mt-3 flex items-center gap-2 text-white/60 text-xs">
                          <span className="truncate max-w-[40%]">
                            {post.author?.name || "Ẩn danh"}
                          </span>
                          <span className="text-white/30">•</span>
                          <span className="whitespace-nowrap">
                            {new Date(post.createdAt).toLocaleDateString(
                              "vi-VN",
                            )}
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

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="px-4 py-2 bg-white/10 text-white rounded-lg disabled:opacity-50"
                  >
                    Trước
                  </button>
                  <span className="text-white/70">
                    Trang {page}/{totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="px-4 py-2 bg-white/10 text-white rounded-lg disabled:opacity-50"
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          )}
        </SidebarWrapper>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps<
  NewsAllProps
> = async () => {
  try {
    const res = await newsService.getPublicBlogPosts(1, 12);
    return {
      props: {
        initialPosts: res.data.blogPosts || [],
        initialTotalPages: res.data.pagination?.totalPages || 1,
      },
    };
  } catch (e) {
    return {
      props: {
        initialPosts: [],
        initialTotalPages: 1,
      },
    };
  }
};
