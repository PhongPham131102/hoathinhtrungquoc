import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

export default function Custom404() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleGoBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <>
      <Head>
        <title>404 - Không tìm thấy trang | HoatHinh3D</title>
        <meta
          name="description"
          content="Trang bạn tìm kiếm không tồn tại. Hãy quay lại trang chủ để tiếp tục xem phim hoạt hình."
        />
      </Head>

      <div className="h-[80vh] bg-[#0a0a0a] flex items-center justify-center px-4">
        <div className="max-w-4xl w-full text-center">
          {/* 404 Illustration */}
          <div className={`mb-8 ${mounted ? "animate-fade-in" : "opacity-0"}`}>
            <div className="relative mx-auto w-64 h-64 sm:w-80 sm:h-80">
              {/* Floating 404 Illustration */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  {/* Main 404 Text with Illustration */}
                  <div
                    className="text-[100px] sm:text-[140px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 leading-none"
                    style={{
                      textShadow: "0 0 30px rgba(147, 51, 234, 0.4)",
                      filter: "drop-shadow(0 0 20px rgba(147, 51, 234, 0.3))",
                    }}
                  >
                    404
                  </div>

                  {/* Decorative Elements */}
                  <div
                    className="absolute -top-4 -right-4 w-8 h-8 bg-yellow-400 rounded-full animate-bounce opacity-80"
                    style={{ animationDelay: "0.5s" }}
                  >
                    <div className="w-full h-full bg-gradient-to-br from-yellow-300 to-orange-400 rounded-full"></div>
                  </div>

                  <div
                    className="absolute -bottom-2 -left-2 w-6 h-6 bg-blue-400 rounded-full animate-bounce opacity-70"
                    style={{ animationDelay: "1s" }}
                  >
                    <div className="w-full h-full bg-gradient-to-br from-blue-300 to-purple-400 rounded-full"></div>
                  </div>

                  <div
                    className="absolute top-1/2 -right-8 w-4 h-4 bg-pink-400 rounded-full animate-bounce opacity-60"
                    style={{ animationDelay: "1.5s" }}
                  >
                    <div className="w-full h-full bg-gradient-to-br from-pink-300 to-red-400 rounded-full"></div>
                  </div>
                </div>
              </div>

              {/* Background decorative circles */}
              <div className="absolute inset-0 pointer-events-none">
                <div
                  className="absolute top-8 left-8 w-2 h-2 bg-white/20 rounded-full animate-pulse"
                  style={{ animationDelay: "0.2s" }}
                ></div>
                <div
                  className="absolute bottom-12 right-12 w-3 h-3 bg-white/15 rounded-full animate-pulse"
                  style={{ animationDelay: "0.8s" }}
                ></div>
                <div
                  className="absolute top-1/3 right-4 w-1 h-1 bg-white/25 rounded-full animate-pulse"
                  style={{ animationDelay: "1.3s" }}
                ></div>
              </div>
            </div>
          </div>

          {/* Main message with illustration */}
          <div className="mb-8" style={{ animationDelay: "0.2s" }}>
            <div className="flex  items-center justify-center ">
              {/* Text content */}
              <div className="flex-col text-center justify-center items-center ">
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                  Oops! Trang không tìm thấy
                </h2>
                <p className="text-white/70 text-lg leading-relaxed max-w-md mx-auto lg:mx-0">
                  Có vẻ như trang bạn đang tìm kiếm đã &quot;biến mất&quot; hoặc
                  chuyển đến một nơi khác. Đừng lo lắng, hãy cùng chúng tôi tìm
                  lại đường đi nhé!
                </p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div
            className={`flex flex-col sm:flex-row gap-3 justify-center ${
              mounted ? "animate-fade-in" : "opacity-0"
            }`}
            style={{ animationDelay: "0.4s" }}
          >
            <button
              onClick={handleGoBack}
              className="cursor-pointer group relative px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium transition-all duration-300 hover:from-blue-600 hover:to-purple-700 hover:scale-105"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                Quay lại
              </span>
            </button>

            <Link
              href="/"
              className="group relative px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium transition-all duration-300 hover:from-blue-600 hover:to-purple-700 hover:scale-105"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
                Trang chủ
              </span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
