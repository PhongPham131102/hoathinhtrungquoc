import Head from "next/head";
import { SeoData } from "@/services/seo";

type SeoHeadProps = {
  title?: string;
  description?: string;
  canonical?: string;
  keywords?: string[];

  seoTitle?: string;
  ogImage?: string;
  seoData?: SeoData | null;
  jsonLd?: any;
  breadcrumbs?: Array<{ name: string; url: string }>;
  isHome?: boolean;
};

export default function SeoHead({
  title,
  description,
  canonical,
  keywords = [],

  ogImage,
  seoTitle,
  seoData,
  jsonLd,
  breadcrumbs,
  isHome = false,
}: SeoHeadProps) {
  const siteName = "Hoạt Hình Trung Quốc ";
  // Ưu tiên dữ liệu từ API nếu có, sau đó mới dùng props
  // Xử lý cấu trúc dữ liệu mới với object seo
  const apiSeoTitle = seoData?.seo?.seoTitle || seoData?.seoTitle;
  const apiSeoDescription =
    seoData?.seo?.seoDescription || seoData?.seoDescription;
  const apiKeywords = seoData?.seo?.keyword || seoData?.keyword;
  const apiCanonical = seoData?.seo?.canonicalUrl || seoData?.canonicalUrl;

  const finalTitle = apiSeoTitle || title || siteName;
  const finalSeoTitle = apiSeoTitle || seoTitle || finalTitle;
  const finalDesc = apiSeoDescription || description || "";
  const finalKeywords = apiKeywords
    ? apiKeywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : keywords;
  const finalCanonical = apiCanonical || canonical;

  return (
    <>
      <Head>
        <title>{finalTitle}</title>
        <meta name="description" content={finalDesc} />
        <meta
          name="google-site-verification"
          content="GWBvXqJHOpTrXflRFpRISmpbRHcyfkc9IJ-UikS3N1Y"
        />
        <meta name="title" content={finalSeoTitle} />
        {finalKeywords.length > 0 && (
          <meta name="keywords" content={finalKeywords.join(", ")} />
        )}
        {finalCanonical && <link rel="canonical" href={finalCanonical} />}
        <meta name="robots" content="follow, index" />

        {/* Open Graph */}
        <meta property="og:title" content={finalTitle} />
        <meta property="og:description" content={finalDesc} />
        {finalCanonical && <meta property="og:url" content={finalCanonical} />}
        <meta property="og:site_name" content={siteName} />
        {ogImage && <meta property="og:image" content={ogImage} />}

        {/* Open Graph */}
        <meta property="og:title" content={finalTitle} />
        <meta property="og:description" content={finalDesc} />
        {canonical && <meta property="og:url" content={canonical} />}
        <meta property="og:site_name" content={siteName} />
        {ogImage && <meta property="og:image" content={ogImage} />}

        <meta
          name="google-site-verification"
          content="GWBvXqJHOpTrXflRFpRISmpbRHcyfkc9IJ-UikS3N1Y"
        />
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-ZWSLM9FBSW"
        ></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-ZWSLM9FBSW');
          `,
          }}
        />

        {/* JSON-LD Schema */}
        {jsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(jsonLd),
            }}
          />
        )}

        {/* BreadcrumbList JSON-LD (dynamic per page) */}
        {((breadcrumbs && breadcrumbs.length > 0) || isHome) && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "@id":
                  `${canonical || ""}#breadcrumb` ||
                  "https://hoathinhtrungquoc.top#breadcrumb",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Trang chủ",
                    item: "https://hoathinhtrungquoc.top",
                  },
                  ...(breadcrumbs || []).map((b, idx) => ({
                    "@type": "ListItem",
                    position: idx + 2,
                    name: b.name,
                    item: b.url,
                  })),
                ],
              }),
            }}
          />
        )}
      </Head>
    </>
  );
}
