"use client";

import { useState, useEffect } from "react";
import { ScheduleResponse } from "@/services/schedule";

interface DayTabsProps {
  scheduleData: ScheduleResponse;
  onDayChange?: (day: string) => void;
  activeDay?: string; // optional controlled active day from parent
}

const days = [
  { key: "Chủ nhật", label: "Chủ Nhật" },
  { key: "Thứ 2", label: "Thứ Hai" },
  { key: "Thứ 3", label: "Thứ Ba" },
  { key: "Thứ 4", label: "Thứ Tư" },
  { key: "Thứ 5", label: "Thứ Năm" },
  { key: "Thứ 6", label: "Thứ Sáu" },
  { key: "Thứ 7", label: "Thứ Bảy" },
];

export default function DayTabs({
  scheduleData,
  onDayChange,
  activeDay: activeDayProp,
}: DayTabsProps) {
  const [activeDay, setActiveDay] = useState(activeDayProp || "Thứ 2");

  // Sync when parent changes active day (via query)
  useEffect(() => {
    if (activeDayProp && activeDayProp !== activeDay) {
      setActiveDay(activeDayProp);
    }
  }, [activeDayProp]);
  // Set active day to first available day if current active day has no data
  useEffect(() => {
    if (scheduleData && scheduleData.data) {
      const availableDays = Object.keys(scheduleData.data);
      if (availableDays.length > 0 && !scheduleData.data[activeDay]) {
        setActiveDay(availableDays[0]);
        onDayChange?.(availableDays[0]);
      }
    }
  }, [scheduleData, activeDay, onDayChange]);

  const handleClick = (key: string) => {
    setActiveDay(key);
    onDayChange?.(key);
  };

  return (
    <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-2 mb-6">
      <div className="flex flex-wrap justify-center gap-2">
        {days.map((day) => {
          const hasData = scheduleData?.data?.[day.key]?.length > 0;
          return (
            <button
              key={day.key}
              onClick={() => handleClick(day.key)}
              // disabled={!hasData}
              className={`
               cursor-pointer px-6 py-3 text-sm font-semibold rounded-xl transition-all duration-200
                ${
                  activeDay === day.key
                    ? "bg-gradient-to-r from-yellow-400 to-yellow-600 text-black shadow-lg shadow-yellow-500/30"
                    : hasData
                      ? "bg-[#252525] text-white/70 hover:text-white hover:bg-[#2d2d2d] border border-white/5"
                      : "bg-[#1a1a1a] text-white/30 border border-white/5 cursor-not-allowed"
                }
              `}
            >
              {day.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
