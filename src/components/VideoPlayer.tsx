"use client";
import { useEffect, useRef } from "react";
import Artplayer from "artplayer";
import Hls from "hls.js";
import artplayerPluginHlsControl from "artplayer-plugin-hls-control";
import { renderToStaticMarkup } from "react-dom/server";
import {
  MdOutlineForward10,
  MdOutlineReplay10,
  MdSubtitles,
} from "react-icons/md";
import { twMerge } from "tailwind-merge";
import artplayerPluginMultipleSubtitles from "artplayer-plugin-multiple-subtitles";

const replay10Icon = renderToStaticMarkup(
  <MdOutlineReplay10 size={24} color="white" />,
);

const forward10Icon = renderToStaticMarkup(
  <MdOutlineForward10 size={24} color="white" />,
);
const mdSubtitles = renderToStaticMarkup(
  <MdSubtitles size={24} color="white" />,
);

const objLang = {
  "AirPlay Not Available": "AirPlay không khả dụng",
  "Aspect Ratio": "Tỷ lệ khung hình",
  "Exit Fullscreen": "Thoát chế độ toàn màn hình",
  "Exit PIP Mode": "Thoát chế độ PIP",
  "Exit Web Fullscreen": "Thoát chế độ toàn màn hình web",
  "Fullscreen Not Supported": "Không hỗ trợ chế độ toàn màn hình",
  "Hide Setting": "Ẩn cài đặt",
  "Jump Play": "Phát",
  "Last Seen": "Lần xem gần nhất",
  "Mini Player": "Trình phát nhỏ",
  "PIP Mode": "Chế độ PIP",
  "PIP Not Supported": "Chế độ PIP không được hỗ trợ",
  "Play Speed": "Tốc độ phát",
  "Show Setting": "Hiển thị cài đặt",
  "Subtitle Offset": "Độ lệch phụ đề",
  "Switch Subtitle": "Chuyển đổi phụ đề",
  "Switch Video": "Chuyển đổi video",
  "Video Flip": "Lật video",
  "Video Info": "Thông tin video",
  "Video Load Failed": "Tải video thất bại",
  "Web Fullscreen": "Toàn màn hình web",
  AirPlay: "AirPlay",
  Close: "Đóng",
  Default: "Mặc định",
  Fullscreen: "Toàn màn hình",
  Horizontal: "Ngang",
  Mute: "Tắt tiếng",
  Normal: "Bình thường",
  Open: "Mở",
  Pause: "Tạm dừng",
  Play: "Phát",
  Rate: "Tốc độ",
  Reconnect: "Kết nối lại",
  Screenshot: "Chụp màn hình",
  Vertical: "Dọc",
  Volume: "Âm lượng",
};

interface VideoPlayerProps {
  src: string;
  srtFiles?: any[];
  srtFile?: string;
  className?: string;
  videoId?: string;
  setSubtitleUrl?: Function;
  originArtRef?: React.MutableRefObject<Artplayer | null>;
}

export default function VideoPlayer({
  src,
  srtFiles = [],
  srtFile = "",
  className = "",
  videoId = "",
  setSubtitleUrl,
  originArtRef,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<Artplayer | null>(null);

  // Lọc loại bỏ các subtitle trùng file_name
  const uniqueSrtFiles = srtFiles.filter(
    (item, index, self) =>
      index === self.findIndex((s) => s.language === item.language),
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Xóa player cũ nếu có
    if (artRef.current) {
      artRef.current.destroy();
      artRef.current = null;
    }
    if (originArtRef?.current) {
      originArtRef.current.destroy();
      originArtRef.current = null;
    }

    const defaultLang = uniqueSrtFiles.find((file) =>
      srtFile.includes(file.file_name),
    )?.language;

    const subtitleSelectors = uniqueSrtFiles
      .filter((file) => file.status === "success")
      .map((file) => ({
        html: file.language.toUpperCase(),
        name: file.language,
        default: file.language === defaultLang,
      }));

    // Tạo Artplayer với plugin HLS Control
    const art = new Artplayer({
      lang: "vi", // Đặt ngôn ngữ là tiếng Việt
      i18n: {
        ar: objLang,
        cs: objLang,
        es: objLang,
        fa: objLang,
        fr: objLang,
        id: objLang,
        ru: objLang,
        tr: objLang,
        en: objLang,
        "zh-cn": objLang,
        "zh-tw": objLang,
        pl: objLang,
        vi: objLang,
      },
      container,
      autoplay: false,
      theme: "#2C8FFF",
      fullscreen: true,
      pip: true,
      autoSize: true,
      autoMini: true,
      screenshot: true,
      setting: true,
      loop: false,
      playbackRate: true,
      miniProgressBar: true,
      autoPlayback: true,
      url: src,
      customType: {
        m3u8: function (video, url, art) {
          if (Hls.isSupported()) {
            if ((art as any).hls) (art as any).hls.destroy();
            const hls = new Hls();
            hls.loadSource(url);
            hls.attachMedia(video);
            (art as any).hls = hls;
            art.on("destroy", () => hls.destroy());
          } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = url;
          } else {
            art.notice.show = "Unsupported playback format: m3u8";
          }
        },
      },
      plugins: [
        artplayerPluginHlsControl({
          quality: {
            setting: true, // Hiển thị trong setting menu
            getName: (level: any) => level.height + "P", // Tên chất lượng
            title: "Chất lượng",
            auto: "Tự động",
          },
          audio: {
            control: true, // Hiển thị audio track trong control
            setting: true, // Hiển thị audio track trong setting
            getName: (track: any) => track.name, // Tên audio track
            title: "Âm thanh",
            auto: "Tự động",
          },
        }),
        ...(uniqueSrtFiles.length > 0 && videoId
          ? [
              artplayerPluginMultipleSubtitles({
                subtitles: uniqueSrtFiles
                  .filter((s) => s.status === "success")
                  .map((s) => ({
                    name: s.language,
                    url: `${process.env.NEXT_PUBLIC_API_SOURCE_URL}/videos/${videoId}/subtitles/${s?.file_name}`,
                    type: "srt",
                  })),
              }),
            ]
          : []),
      ],
      settings: [
        {
          width: 200,
          html: "Subtitle",
          tooltip: defaultLang,
          icon: mdSubtitles,
          selector: [
            {
              html: "Display",
              tooltip: "Show",
              switch: true,
              onSwitch: function (item) {
                item.tooltip = item.switch ? "Hide" : "Show";
                art.subtitle.show = !item.switch;
                return !item.switch;
              },
            },
            ...subtitleSelectors,
          ],
          onSelect: function (item) {
            const plugin = art.plugins?.multipleSubtitles;
            if (!plugin || typeof (plugin as any).tracks !== "function") return;

            if (item.name) {
              const selected = uniqueSrtFiles.find(
                (f) => f.language.toLowerCase() === item.name.toLowerCase(),
              );
              if (selected) {
                const url = `${process.env.NEXT_PUBLIC_API_SOURCE_URL}/videos/${videoId}/subtitles/${selected.file_name}`;
                if (plugin && typeof (plugin as any).reset === "function") {
                  (plugin as any).reset();
                }
                if (plugin && typeof (plugin as any).tracks === "function") {
                  (plugin as any).tracks([item.name]);
                }
                if (typeof setSubtitleUrl === "function") {
                  setSubtitleUrl(url);
                }
              }
            }
            return item.html;
          },
        },
      ],
    });

    art.controls.add({
      position: "left",
      html: replay10Icon,
      click: () => (art.backward = 10),
      tooltip: "10 giây trước",
      index: 99,
      style: { padding: "6px" },
    });

    art.controls.add({
      position: "left",
      html: forward10Icon,
      click: () => (art.forward = 10),
      tooltip: "10 giây sau",
      index: 100,
      style: { padding: "6px" },
    });

    art.once("ready", () => {
      const plugin = art.plugins?.multipleSubtitles;
      if (
        plugin &&
        typeof (plugin as any).reset === "function" &&
        typeof (plugin as any).tracks === "function"
      ) {
        (plugin as any).reset();
        if (defaultLang) {
          (plugin as any).tracks([defaultLang]);
        }
      }
    });

    artRef.current = art;
    if (originArtRef) {
      originArtRef.current = art;
    }

    art.on("autoSize", () => {
      setTimeout(() => {
        document
          .querySelectorAll(".art-video-player")
          .forEach((el) =>
            el.setAttribute("style", "border-radius: 8px; overflow: hidden;"),
          );
      }, 100);
    });

    return () => {
      art.destroy();
    };
  }, [src]);

  return (
    <div
      ref={containerRef}
      className={twMerge("w-full h-[320px] !rounded-xl", className)}
    />
  );
}
