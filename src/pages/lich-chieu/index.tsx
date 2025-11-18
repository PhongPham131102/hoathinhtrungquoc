import EarlySchedule from "@/component/main/EarlySchedule";
import DayTabs from "@/component/main/DayTabs";
import { scheduleService, ScheduleResponse } from "@/services/schedule";
import { GetServerSideProps } from "next";
import Head from "next/head";
import SeoHead from "@/components/SeoHead";
import { useState } from "react";
import { useSeoData } from "@/services/seo";

interface ShowTimesProps {
  scheduleData: ScheduleResponse;
  initialDay?: string;
}

export default function ShowTimes({
  scheduleData,
  initialDay,
}: ShowTimesProps) {
  const [activeDay, setActiveDay] = useState(initialDay || "Thứ 2");
  // Lấy SEO từ API cho trang lịch chiếu
  const { seoData: apiSeoData } = useSeoData("lich-chieu");

  const handleDayChange = (day: string) => {
    setActiveDay(day);
  };

  return (
    <>
      <SeoHead
        title="Lịch chiếu phim hoạt hình"
        description="Theo dõi lịch chiếu phim hoạt hình từng ngày, cập nhật liên tục."
        canonical={
          typeof window !== "undefined" ? window.location.href : undefined
        }
        seoData={apiSeoData}
        breadcrumbs={[
          {
            name: "Lịch chiếu",
            url:
              typeof window !== "undefined"
                ? window.location.href
                : "https://hoathinhtrungquoc.top/lich-chieu",
          },
        ]}
      />

      <div className="min-h-screen bg-[#0a0a0a]">
        <div className="container-custom py-3">
          {/* Header */}
          <div className="text-center mb-3">
            <div className="inline-flex items-center gap-3 px-6 py-4 bg-[#1a1a1a] border border-white/10 rounded-2xl shadow-xl">
              <h1 className="text-2xl md:text-3xl font-bold gradient-text ">
                Lịch chiếu phim hoạt hình
              </h1>
            </div>
          </div>

          {/* Day Tabs */}
          <DayTabs
            scheduleData={scheduleData}
            onDayChange={handleDayChange}
            activeDay={activeDay}
          />

          {/* Schedule Content */}
          <EarlySchedule scheduleData={scheduleData} activeDay={activeDay} />
        </div>
      </div>
    </>
  );
}

// SSR: Fetch schedule data on server side
export const getServerSideProps: GetServerSideProps = async (ctx) => {
  try {
    const scheduleData = await scheduleService.getSchedule();
    const q = ctx.query?.day;
    const allowedDays = [
      "Thứ 2",
      "Thứ 3",
      "Thứ 4",
      "Thứ 5",
      "Thứ 6",
      "Thứ 7",
      "Chủ nhật",
    ];
    const initialDay =
      typeof q === "string" && allowedDays.includes(q) ? q : "Thứ 2";

    return {
      props: {
        scheduleData,
        initialDay,
      },
    };
  } catch (error) {
    console.error("Failed to fetch schedule data in SSR:", error);
    // Fallback: return empty data if API fails
    return {
      props: {
        scheduleData: {
          statusCode: 200,
          message: "Lấy lịch chiếu phim thành công",
          data: {},
        },
      },
    };
  }
};
