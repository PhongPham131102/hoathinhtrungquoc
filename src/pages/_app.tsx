/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import "@/styles/globals.css";
import "swiper/css";
import "swiper/css/navigation";
import type { AppProps } from "next/app";
import Head from "next/head";
import Script from "next/script";
import Footer from "@/component/footer/Footer";
import Header from "@/component/header/header";
import { useState } from "react";
import { LayoutProvider, useLayout } from "@/contexts/LayoutContext";
import { layoutService } from "@/services/layout";
import ProgressBar from "@/components/ui/progress-bar";

function AppContent({ Component, pageProps }: AppProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { header } = useLayout();

  const onClose = (event: any) => {
    setIsOpen(event);
  };

  // Get SEO data từ header
  const titleSEO = layoutService.getTitleSEO(header);
  const metaDescription = layoutService.getMetaDescription(header);
  const faviconUrl = layoutService.getFaviconUrl(header);

  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{titleSEO}</title>
        <meta
          name="google-site-verification"
          content="GWBvXqJHOpTrXflRFpRISmpbRHcyfkc9IJ-UikS3N1Y"
        />
        <meta name="description" content={metaDescription} />
        <meta name="title" content={titleSEO} />
        {/* Favicon */}
        <link rel="icon" href={faviconUrl} />
        <link rel="shortcut icon" href={faviconUrl} />
        <link rel="apple-touch-icon" href={faviconUrl} />

        {/* Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />

        {/* Custom script từ header */}
        {header?.script && (
          <script dangerouslySetInnerHTML={{ __html: header.script }} />
        )}

        {/* Organization Schema JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": "https://hoathinhtrungquoc.top#organization",
              name: "Hoạt Hình Trung Quốc",
              alternateName: [
                "hoạt hình trung quốc",
                "hoạt hình 3d",
                "hoạt hình 3d trung quốc",
                "hoạt hình trung quốc 3d",
                "hh3d",
              ],
              url: "https://hoathinhtrungquoc.top",
              description:
                "Hoathinhtrungquoc.top - Tuyển tập những bộ phim hoạt hình Trung Quốc 3D vietsub mới nhất, xem phim nhanh, miễn phí với chất lượng HD.",
              foundingDate: "2025-09-22",
              sameAs: [
                "https://www.facebook.com/profile.php?id=61581897436500",
                "https://www.youtube.com/@hoathinhtrungquoccc",
                "https://x.com/hoathinh3dtrung",
                "https://www.pinterest.com/hoathinhtrungquocc/",
                "https://www.instagram.com/hoathinhtrungquoc/",
                "https://www.linkedin.com/in/hoathinhtrungquoc-66536838a/",
              ],
              logo: {
                "@type": "ImageObject",
                url: "https://api.hoathinhtrungquoc.top/uploads/images/logo-hoat-hinh-trung-quoc-top.png",
              },
              contactPoint: {
                "@type": "ContactPoint",
                telephone: "+84-098 2746 688",
                contactType: "customer service",
                email: "hoathinhtrungquocc@gmail.com",
                areaServed: "VN",
                availableLanguage: "vi-VN",
              },
            }),
          }}
        />
      </Head>

      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-ZWSLM9FBSW"
        strategy="beforeInteractive"
      />
      <Script id="gtag-init" strategy="beforeInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);} 
          gtag('js', new Date());
          gtag('config', 'G-ZWSLM9FBSW');
        `}
      </Script>

      {/* Progress Bar */}
      <ProgressBar />

      <Header />
      <main>
        <Component {...pageProps} />
      </main>
      <Footer />
    </>
  );
}

export default function App(props: AppProps) {
  return (
    <LayoutProvider>
      <AppContent {...props} />
    </LayoutProvider>
  );
}
