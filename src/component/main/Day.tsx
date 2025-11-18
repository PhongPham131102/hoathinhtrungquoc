"use client";

import Link from "next/link";
import { useState } from "react";

const days = [
  { id: "new", label: "Mới", sub: "Cập Nhật" },
  { id: "mon", label: "Mon", sub: "Thứ Hai" },
  { id: "tue", label: "Tue", sub: "Thứ Ba" },
  { id: "wed", label: "Wed", sub: "Thứ Tư" },
  { id: "thu", label: "Thu", sub: "Thứ Năm" },
  { id: "fri", label: "Fri", sub: "Thứ Sáu" },
  { id: "sat", label: "Sat", sub: "Thứ Bảy" },
  { id: "sun", label: "Sun", sub: "Chủ Nhật" },
];

export default function Day() {
  const [active, setActive] = useState("new");

  return (
    <div className="relative py-4 bg-[#0a0a0a]">
      <div className="container-custom">
        <div className="glass rounded-2xl p-2">
          <ul className="flex w-full overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-between sm:overflow-visible gap-2">
            {days.map((day) => (
              <li key={day.id} className="flex-shrink-0">
                <Link
                  href="#"
                  onClick={() => setActive(day.id)}
                  className={`block text-center px-4 py-3 rounded-xl transition-all duration-300 min-w-[100px]
                  ${
                    active === day.id
                      ? "glass border border-primary/50 glow text-white"
                      : "text-white/70 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10"
                  }`}
                >
                  <span className="block font-semibold text-sm leading-none">
                    {day.label}
                  </span>
                  <span className="block text-xs mt-1 opacity-80">
                    {day.sub}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
