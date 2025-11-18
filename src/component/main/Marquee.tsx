"use client";
import { useState, useRef } from "react";

interface MarqueeProps {
  messages: string[];
  speed?: number; // Thời gian chạy 1 vòng (giây)
}

export default function Marquee({ messages, speed = 20 }: MarqueeProps) {
  const [isPaused, setIsPaused] = useState(false);
  const marqueeRef = useRef<HTMLDivElement>(null);

  // Lặp lại messages để chạy liền mạch
  const repeatedMessages = [...messages, ...messages];

  return (
    <div className="w-full overflow-hidden whitespace-nowrap relative bg-gray-900 py-2.5 shadow-[0_0.1em_0.5em]">
      <div
        ref={marqueeRef}
        className="inline-block whitespace-nowrap"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        style={{
          display: "inline-block",
          animation: `marquee ${speed}s linear infinite`,
          animationPlayState: isPaused ? "paused" : "running",
          whiteSpace: "nowrap",
        }}
      >
        {repeatedMessages.map((msg, index) => (
          <span
            key={index}
            className="mx-4 font-semibold p-[5px] text-[#cdb620] shadow-[0_0.1em_0.5em]"
            style={{
              textShadow:
                "rgba(221, 51, 51, 0.51) 1px 1px 1px, rgb(231, 195, 22) 0px 0px 10px, rgb(0, 0, 0) 0px 0px 10px",
            }}
          >
            {msg}
          </span>
        ))}
      </div>

      {/* Inline keyframes */}
      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  );
}
