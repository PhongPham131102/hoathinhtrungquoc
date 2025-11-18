export function MapSlug(slug: string) {
  let title: string = "Mới Cập Nhật";

  switch (slug) {
    case "phim-le":
      title = "Phim Lẻ";
      break;
    case "dang-chieu":
      title = "Phim Đang Chiếu";
      break;
    case "hoan-thanh":
      title = "Phim Hoàn Thành";
      break;
    case "top-10-hhtq":
      title = "Top 10 HH3D";
      break;
    case "danh-gia-cao":
      title = "HH3D Đánh Giá Cao";
      break;
    case "tim-kiem":
      title = "Kết Quả Tìm Kiếm";
      break;
    case "huyen-huyen":
      title = "Huyền Huyễn";
      break;
    case "xuyen-khong":
      title = "Xuyên Không";
      break;
    case "trung-sinh":
      title = "Trùng Sinh";
      break;
    case "tien-hiep":
      title = "Tiên Hiệp";
      break;
    case "co-trang":
      title = "Cổ Trang";
      break;
    case "hai-huoc":
      title = "Hài Hước";
      break;
    case "kiem-hiep":
      title = "Kiếm Hiệp";
      break;
    case "hien-dai":
      title = "Hiện Đại";
      break;
    default:
      title = "Mới Cập Nhật";
      break;
  }

  return title;
}
