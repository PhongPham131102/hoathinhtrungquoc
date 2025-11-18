"use client";

import Image from "next/image";
import Link from "next/link";

export default function EarlyScheduleList() {
  const earlyScheduleData = [
    {
      href: "#",
      imgSrc:
        "https://hoathinh3d.gg/wp-content/uploads/2023/06/dau-la-dai-luc-2-tuyet-the-duong-mon-8-scaled.jpg",
      title: "Đấu La Đại Lục 2: Tuyệt Thế Đường Môn",
      episode: "Tập 121",
      time: "18:00",
    },
    {
      href: "#",
      imgSrc:
        "https://hoathinh3d.gg/wp-content/uploads/2023/06/dau-la-dai-luc-2-tuyet-the-duong-mon-8-scaled.jpg",
      title: "Kimetsu no Yaiba: Swordsmith Village Arc",
      episode: "Tập 05",
      time: "19:00",
    },
    // ... (các phần tử khác)
  ];

  return (
    <div className="relative overflow-hidden p-[10px] sm:p-[20px] rounded-[10px] bg-[#1a1a1a] border border-[#333] shadow-md">
      {/* Danh sách */}
      <div
        className="
          grid
          grid-cols-1
          sm:grid-cols-2
          md:grid-cols-3
          lg:grid-cols-4
          gap-[10px] sm:gap-[15px]
        "
      >
        {earlyScheduleData.map((item, index) => (
          <Link
            key={index}
            href={item.href}
            className="
              flex 
              flex-col sm:flex-row
              items-start sm:items-center
              gap-[10px] sm:gap-[12px]
              p-[10px] sm:p-[12px]
              rounded-[8px]
              border border-[#333]
              bg-[#1e1e1e]
              text-white
              no-underline
              hover:bg-[#252525]
              transition-all duration-300
            "
          >
            {/* Poster */}
            <div className="relative flex-shrink-0">
              <Image
                src={item.imgSrc}
                alt={item.title}
                width={90}
                height={120}
                className="
                  w-[100%] sm:w-[80px] md:w-[90px]
                  h-[150px] sm:h-[100px] md:h-[120px]
                  object-cover rounded-[6px]
                "
              />
              {/* Góc thời gian */}
              <div className="absolute top-[-10px] left-[-10px] bg-[#ffd700] text-black px-[8px] py-[3px] rounded-br-[6px] rotate-[-10deg] font-bold text-[12px] shadow-md">
                {item.time}
              </div>
            </div>

            {/* Nội dung */}
            <div className="flex flex-col flex-1 items-start">
              <h3 className="text-[14px] sm:text-[15px] font-semibold leading-[1.4] line-clamp-2">
                {item.title}
              </h3>
              <div className="flex items-center gap-[5px] text-[13px] text-[#00c6ff] mt-[6px]">
                <i className="fas fa-film"></i>
                <span>{item.episode}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
