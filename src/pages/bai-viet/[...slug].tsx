import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import { newsService, BlogPostEntity } from "@/services/news";
import {
  FaCalendarAlt,
  FaEye,
  FaTag,
  FaArrowLeft,
  FaList,
  FaArrowUp,
} from "react-icons/fa";
import SidebarWrapper from "@/component/main/SidebarWrapper";
import SeoHead from "@/components/SeoHead";

interface TocItem {
  id: string;
  text: string;
  level: number;
  children: TocItem[];
}

const BlogPostDetailPage: React.FC = () => {
  const router = useRouter();
  const { slug } = router.query;

  const [blogPost, setBlogPost] = useState<BlogPostEntity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showToc, setShowToc] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Đảm bảo component đã mount trên client
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Theo dõi scroll để hiển thị nút quay lại đầu trang
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.pageYOffset > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Hàm scroll to top
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Hàm tạo ID từ text
  const generateId = (text: string): string => {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9\s]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  };

  // Trích xuất mục lục từ content HTML
  const extractTableOfContents = (htmlContent: string): TocItem[] => {
    if (!htmlContent) return [];

    // Kiểm tra nếu đang chạy trên client
    if (typeof window === "undefined") return [];

    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, "text/html");

      // Lấy tất cả các heading từ h1 đến h6
      const allHeadings = doc.querySelectorAll("h1, h2, h3, h4, h5, h6");

      if (allHeadings.length === 0) {
        return [];
      }

      // Tìm level nhỏ nhất (heading quan trọng nhất)
      let minLevel = 6;
      allHeadings.forEach((heading) => {
        const level = parseInt(heading.tagName.substring(1));
        if (level < minLevel) minLevel = level;
      });

      const toc: TocItem[] = [];
      let currentParent: TocItem | null = null;

      allHeadings.forEach((heading) => {
        const text = heading.textContent?.trim() || "";
        if (!text) return;

        const id = generateId(text);
        const level = parseInt(heading.tagName.substring(1));

        // Nếu là level nhỏ nhất (mục chính)
        if (level === minLevel) {
          currentParent = {
            id,
            text,
            level,
            children: [],
          };
          toc.push(currentParent);
        }
        // Nếu là level kế tiếp (mục con) và có parent
        else if (level === minLevel + 1 && currentParent) {
          currentParent.children.push({
            id,
            text,
            level,
            children: [],
          });
        }
        // Bỏ qua các level khác
        else {
        }
      });

      return toc;
    } catch (error) {
      console.error("Error extracting TOC:", error);
      return [];
    }
  };

  // Thêm ID vào các thẻ heading trong content
  const addIdsToHeadings = (htmlContent: string): string => {
    if (!htmlContent) return htmlContent;

    // Kiểm tra nếu đang chạy trên client
    if (typeof window === "undefined") return htmlContent;

    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, "text/html");
      // Hỗ trợ tất cả các heading từ h1 đến h6
      const headings = doc.querySelectorAll("h1, h2, h3, h4, h5, h6");

      headings.forEach((heading) => {
        const text = heading.textContent?.trim() || "";
        if (text) {
          const id = generateId(text);
          heading.setAttribute("id", id);
        }
      });

      return doc.body.innerHTML;
    } catch (error) {
      console.error("Error adding IDs to headings:", error);
      return htmlContent;
    }
  };

  // Tính toán mục lục
  const tableOfContents = useMemo(() => {
    if (!isClient || !blogPost?.content) {
      return [];
    }

    const toc = extractTableOfContents(blogPost.content);

    return toc;
  }, [isClient, blogPost?.content]);

  // Xử lý content với ID
  const processedContent = useMemo(() => {
    if (!isClient || !blogPost?.content) return blogPost?.content || "";
    return addIdsToHeadings(blogPost.content);
  }, [isClient, blogPost?.content]);

  const scrollToHeading = (id: string) => {
    const element = document.getElementById(id);
    if (!element) return;

    // Lấy chiều cao header
    let headerHeight = 0;
    const header = document.querySelector("header");
    if (header) {
      headerHeight = header.offsetHeight;
    }

    const buffer = 20; // khoảng cách buffer
    const totalOffset = headerHeight + buffer;

    // Lấy vị trí tuyệt đối của element
    const elementRect = element.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const elementTop = elementRect.top + scrollTop;

    // Vị trí cần scroll tới
    const targetPosition = elementTop - totalOffset;

    // Scroll đến vị trí
    window.scrollTo({
      top: targetPosition,
      behavior: "smooth",
    });

    // KHÔNG đóng mục lục ngay - đợi scroll xong (800ms)
    setTimeout(() => {
      setShowToc(false);
    }, 800);
  };

  useEffect(() => {
    const fetchBlogPost = async () => {
      // Handle array slug from [...slug] routing
      const slugString = Array.isArray(slug) ? slug[0] : slug;

      if (!slugString || typeof slugString !== "string") {
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await newsService.getBlogPostBySlug(slugString);

        setBlogPost(response.data);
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

    fetchBlogPost();
  }, [slug]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getCategoryName = () => {
    if (blogPost?.category && blogPost.category.length > 0) {
      return blogPost.category[0].name;
    }
    return "Tin tức";
  };

  const getCategorySlug = () => {
    if (blogPost?.category && blogPost.category.length > 0) {
      return blogPost.category[0].slug;
    }
    return "tin-tuc";
  };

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

  if (!blogPost) {
    return (
      <div className="min-h-screen bg-[#0a0a0a]">
        <div className="container-custom py-8">
          <div className="text-center py-16">
            <h1 className="text-2xl font-bold text-white mb-4">
              Không tìm thấy bài viết
            </h1>
            <p className="text-white/70 mb-6">
              Bài viết bạn tìm kiếm không tồn tại hoặc đã bị xóa.
            </p>
            <Link
              href="/tin-tuc"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
            >
              Xem tin tức
            </Link>
          </div>
        </div>
      </div>
    );
  }
  // Tạo schema JSON-LD cho Article
  const articleSchema = blogPost
    ? (() => {
      const baseSchema: any = {
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": `https://hoathinhtrungquoc.top/bai-viet/${blogPost.slug}`,
        headline: blogPost.pageTitle || blogPost.title,
        keywords:
          blogPost.mainKeyword ||
          "hoạt hình trung quốc, phim hoạt hình 3d, tin tức",
        description: blogPost.pageDescription || blogPost.title,
        name: blogPost.pageTitle || blogPost.title,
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

      // Thêm datePublished nếu có
      if (blogPost.publishDate) {
        baseSchema.datePublished = new Date(
          blogPost.publishDate,
        ).toISOString();
      } else if (blogPost.createdAt) {
        baseSchema.datePublished = new Date(blogPost.createdAt).toISOString();
      } else {
        baseSchema.datePublished = "2024-06-04T10:41:22+07:00"; // Ngày mặc định
      }

      // Thêm dateModified nếu có
      if (blogPost.updatedAt) {
        baseSchema.dateModified = new Date(blogPost.updatedAt).toISOString();
      } else {
        baseSchema.dateModified = new Date().toISOString();
      }

      // Thêm author nếu có
      if (blogPost.author) {
        baseSchema.author = {
          "@type": "Person",
          name: blogPost.author.name,
          url: blogPost.author.username
            ? `https://hoathinhtrungquoc.top/author/${blogPost.author.username}`
            : undefined,
        };
      }

      // Thêm image nếu có
      if (blogPost.featuredImage?.url) {
        baseSchema.image = {
          "@type": "ImageObject",
          url: blogPost.featuredImage.url,
          width: blogPost.featuredImage.width || 1200,
          height: blogPost.featuredImage.height || 675,
          caption: blogPost.featuredImage.caption || blogPost.title,
        };
      }

      // Thêm wordCount nếu có content
      if (blogPost.content) {
        const wordCount = blogPost.content
          .replace(/<[^>]*>/g, "")
          .split(/\s+/).length;
        baseSchema.wordCount = wordCount;
      }

      // Thêm viewCount
      if (blogPost.viewCount) {
        baseSchema.interactionStatistic = {
          "@type": "InteractionCounter",
          interactionType: "https://schema.org/ReadAction",
          userInteractionCount: blogPost.viewCount,
        };
      }

      return baseSchema;
    })()
    : null;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <SeoHead
        title={blogPost.pageTitle || blogPost.title}
        description={blogPost.pageDescription}
        canonical={blogPost.canonicalUrl}
        keywords={blogPost.keywords}
        ogImage={blogPost.featuredImage?.url}
        jsonLd={articleSchema}
        breadcrumbs={[
          { name: "Tin tức", url: "https://hoathinhtrungquoc.top/tin-tuc" },
          ...(blogPost.category && blogPost.category.length > 0
            ? [
              {
                name: blogPost.category[0].name,
                url: `https://hoathinhtrungquoc.top/tin-tuc/${blogPost.category[0].slug}`,
              },
            ]
            : []),
          {
            name: blogPost.title,
            url: `https://hoathinhtrungquoc.top/bai-viet/${blogPost.slug}`,
          },
        ]}
      />
      <div className="container-custom px-4 py-4 md:py-8">
        <SidebarWrapper pageType="article">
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
              <Link
                href="/tin-tuc"
                className="text-white/70 hover:text-white transition-colors"
              >
                Tin tức
              </Link>
              <span className="text-white/50">/</span>
              <Link
                href={`/tin-tuc/${getCategorySlug()}`}
                className="text-white/70 hover:text-white transition-colors"
              >
                {getCategoryName()}
              </Link>
              <span className="text-white/50">/</span>
              <span className="text-primary truncate max-w-[200px] md:max-w-none">
                {blogPost.title}
              </span>
            </div>
          </div>
          <div className="bg-[#1a1a1a]/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 md:p-8 shadow-lg shadow-black/20">
            <div
              id="blog-post-content"
              className="max-w-4xl mx-auto px-2 md:px-0 "
            >
              {/* Article Header */}
              <div className="mb-6 md:mb-8">
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4 leading-tight">
                  {blogPost.title}
                </h1>

                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-2 md:gap-4 text-white/60 text-xs md:text-sm mb-6">
                  <div className="flex items-center gap-2">
                    <FaCalendarAlt className="text-white/60" />
                    <span>{formatDate(blogPost.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaEye className="text-white/60" />
                    <span>{blogPost.viewCount} lượt xem</span>
                  </div>
                  {blogPost.category && blogPost.category.length > 0 && (
                    <div className="flex items-center gap-2">
                      <FaTag className="text-white/60" />
                      <span>{getCategoryName()}</span>
                    </div>
                  )}
                </div>



                {/* Featured Image */}
                {blogPost.featuredImage && (
                  <div className="relative w-full overflow-hidden mb-8">
                    <Image
                      src={blogPost.featuredImage.url}
                      alt={blogPost.featuredImage.alt || blogPost.title}
                      width={blogPost.featuredImage.width || 1200}
                      height={blogPost.featuredImage.height || 675}
                      sizes="100vw"
                      className="w-full h-auto object-contain"
                    />
                    {blogPost.featuredImage.caption && (
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                        <p className="text-white/80 text-sm">
                          {blogPost.featuredImage.caption}
                        </p>
                      </div>
                    )}
                  </div>
                )}
                {/* Table of Contents - Balanced & Compact */}
                {tableOfContents.length > 0 && (
                  <div className="not-prose mb-5 w-full lg:w-1/2 bg-[#1a1a1a]/80 border border-white/10 rounded overflow-hidden inline-block ">
                    {/* TOC Header */}
                    <button
                      onClick={() => setShowToc(!showToc)}
                      className="w-full flex items-center justify-between px-3 py-2 bg-white/5 hover:bg-white/10 transition-all duration-200 border-b border-white/10 cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <FaList className="text-primary text-xs group-hover:scale-110 transition-transform duration-200" />
                        <span className="text-sm font-medium text-white group-hover:text-primary transition-colors duration-200">
                          Mục lục
                        </span>
                      </div>
                      <svg
                        className={`w-3.5 h-3.5 text-white/60 group-hover:text-primary transition-all duration-200 ${showToc ? "rotate-180" : ""
                          }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>

                    {/* TOC Content */}
                    <div
                      className={`transition-all duration-300 ${showToc ? " opacity-100" : "max-h-0 opacity-0"
                        } overflow-y-auto scrollbar-thin scrollbar-thumb-white/10`}
                    >
                      <nav className="px-3 py-2.5">
                        <ul
                          className="space-y-0.5"
                          style={{ listStyle: "none", padding: 0, margin: 0 }}
                        >
                          {tableOfContents.map((item, index) => {
                            // Kiểm tra xem text có bắt đầu bằng số không (VD: "1.", "1)", "1 -", v.v.)
                            const hasNumber = /^\d+[\.\)\-\s]/.test(
                              item.text.trim(),
                            );
                            const mainNumber = index + 1;
                            const displayText = hasNumber
                              ? item.text
                              : `${mainNumber}. ${item.text}`;

                            return (
                              <li key={item.id} style={{ listStyle: "none" }}>
                                {/* Main Items */}
                                <button
                                  onClick={() => scrollToHeading(item.id)}
                                  className="text-left w-full px-2 py-1 transition-all duration-200 cursor-pointer group/main"
                                >
                                  <span className="text-sm text-white/90 group-hover/main:text-primary group-hover/main:translate-x-0.5 transition-all duration-200 leading-relaxed inline-block">
                                    {displayText}
                                  </span>
                                </button>

                                {/* Sub Items (children) */}
                                {item.children.length > 0 && (
                                  <ul
                                    className="ml-6 mt-0.5 space-y-0.5"
                                    style={{
                                      listStyle: "none",
                                      padding: 0,
                                      margin: "0.125rem 0 0 1.5rem",
                                    }}
                                  >
                                    {item.children.map((child, childIndex) => {
                                      // Kiểm tra xem text con có bắt đầu bằng số không
                                      const childHasNumber =
                                        /^\d+[\.\)\-\s]/.test(child.text.trim());
                                      const subNumber = `${mainNumber}.${childIndex + 1}`;
                                      const displayChildText = childHasNumber
                                        ? child.text
                                        : `${subNumber} ${child.text}`;

                                      return (
                                        <li
                                          key={child.id}
                                          style={{ listStyle: "none" }}
                                        >
                                          <button
                                            onClick={() =>
                                              scrollToHeading(child.id)
                                            }
                                            className="text-left w-full px-2 py-0.5 transition-all duration-200 cursor-pointer group/sub"
                                          >
                                            <span className="text-xs text-white/70 group-hover/sub:text-white group-hover/sub:translate-x-0.5 transition-all duration-200 leading-relaxed inline-block">
                                              {displayChildText}
                                            </span>
                                          </button>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </nav>
                    </div>
                  </div>
                )}
              </div>

              {/* Article Content */}
              <div className="prose prose-invert prose-lg w-full">
                {blogPost.content ? (
                  <div
                    className="text-white/90 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: processedContent }}
                  />
                ) : (
                  <div className="text-white/90 leading-relaxed">
                    <p className="text-xl mb-6">{blogPost.pageDescription}</p>
                    <div className="bg-[#252525] border border-white/5 rounded-xl p-6">
                      <p className="text-white/70 italic">
                        Nội dung chi tiết của bài viết sẽ được cập nhật sớm nhất.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Article Footer */}
              <div className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-white/10">
                <div className="flex flex-wrap gap-2 mb-4 md:mb-6">
                  {blogPost.category &&
                    blogPost.category.map((cat) => (
                      <Link
                        key={cat._id}
                        href={`/tin-tuc/${cat.slug}`}
                        className="px-2 md:px-3 py-1 bg-primary/20 text-primary rounded-full text-xs md:text-sm hover:bg-primary/30 transition-colors"
                      >
                        #{cat.name}
                      </Link>
                    ))}
                </div>

                <div className="flex justify-start">
                  <Link
                    href={`/tin-tuc/${getCategorySlug()}`}
                    className="inline-flex items-center px-4 md:px-6 py-2 md:py-3 rounded-md text-white font-medium text-sm md:text-base bg-gradient-to-r from-[#6C72FF] to-[#FF4FA3] hover:opacity-90 transition-colors duration-150"
                  >
                    <FaArrowLeft className="w-3 h-3 md:w-4 md:h-4 mr-2" />
                    <span className="hidden sm:inline">
                      Quay lại {getCategoryName()}
                    </span>
                    <span className="sm:hidden">Quay lại</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </SidebarWrapper>
      </div >

      {/* Scroll to Top Button */}
      {
        showScrollTop && (
          <button
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-50 p-3 bg-gradient-to-br from-primary to-accent rounded-full shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/50 hover:scale-110 transition-all duration-300 group"
            aria-label="Quay lại đầu trang"
          >
            <FaArrowUp className="w-4 h-4 text-white group-hover:scale-110 transition-transform duration-200" />
          </button>
        )
      }
    </div >
  );
};

export default BlogPostDetailPage;
