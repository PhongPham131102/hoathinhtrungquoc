import { useRouter } from "next/router";
import Head from "next/head";
import SeoHead from "@/components/SeoHead";
import Movies from "@/component/main/Movies";
import SidebarWrapper from "@/component/main/SidebarWrapper";

export default function TimKiem() {
  const router = useRouter();
  const { q: searchQuery, type, status, category } = router.query;

  // Tạo filters object từ query params
  const filters = {
    type: type as "single" | "series" | undefined,
    status: status as "ongoing" | "complete" | undefined,
    category: category as string | undefined,
    search: searchQuery as string | undefined,
  };

  // Tạo title dựa trên query params
  const getPageTitle = () => {
    if (searchQuery) {
      return `Kết quả tìm kiếm: "${searchQuery}"`;
    }
    return "Tìm kiếm";
  };

  const pageTitle = getPageTitle();

  return (
    <>
      <SeoHead
        title={pageTitle}
        description={`Tìm kiếm phim hoạt hình với từ khóa "${searchQuery || ""}".`}
        canonical={
          typeof window !== "undefined" ? window.location.href : undefined
        }
        breadcrumbs={[
          {
            name: "Tìm kiếm",
            url:
              typeof window !== "undefined"
                ? window.location.href
                : "https://hoathinhtrungquoc.top/tim-kiem",
          },
        ]}
      />
      <Head>
        <title>{pageTitle} - HoatHinh3D</title>
        <meta
          name="description"
          content={`Tìm kiếm phim hoạt hình với từ khóa "${
            searchQuery || ""
          }" tại HoatHinh3D. Chất lượng HD, Vietsub, Thuyết minh đầy đủ.`}
        />
        <meta
          name="keywords"
          content="tìm kiếm phim, phim hoạt hình, anime, vietsub, thuyết minh, HD"
        />
        <meta property="og:title" content={`${pageTitle} - HoatHinh3D`} />
        <meta
          property="og:description"
          content={`Tìm kiếm phim hoạt hình với từ khóa "${searchQuery || ""}"`}
        />
        <meta property="og:type" content="website" />
      </Head>

      <div className="min-h-screen bg-[#0a0a0a]">
        <div className="container-custom py-8">
          <SidebarWrapper pageType="movie">
            <Movies slug="tim-kiem" filters={filters} />
          </SidebarWrapper>
        </div>
      </div>
    </>
  );
}
