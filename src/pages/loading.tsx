import Image from "next/image";

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="text-center">
        <Image
          src="/logo.webp"
          alt="Loading..."
          className="w-20 h-20 animate-spin mx-auto mb-4"
          style={{ animationDuration: "1.5s" }}
        />
        <h2 className="text-xl font-semibold text-white mb-2">Đang tải...</h2>
        <p className="text-gray-400">Vui lòng chờ trong giây lát</p>
      </div>
    </div>
  );
}
