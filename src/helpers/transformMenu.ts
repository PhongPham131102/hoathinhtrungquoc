import { MenuItem as APIMenuItem } from "@/services/menus";
import {
  menuUIConfigMap,
  categoryDescriptions,
  dropdownConfig,
} from "./menuConfig";

// Type definitions cho menu items của component
export interface MenuItemBase {
  groupName: string;
  label: string;
}

export interface LinkMenuItem extends MenuItemBase {
  type: "link";
  href: string;
  mobileLabel?: string;
  mobileShortLabel?: string;
  icon?: React.ComponentType<{
    onClick?: () => void;
    href?: string;
    size?: number;
    className?: string;
  }>;
  iconAnimation?: string;
  iconColor?: string;
  gradientColor?: string;
}

export interface DropdownMenuItem extends MenuItemBase {
  type: "dropdown";
  icon?: React.ComponentType<{
    onClick?: () => void;
    href?: string;
    size?: number;
    className?: string;
  }>;
  iconAnimation?: string;
  gridCols?: number;
  width?: string;
  href?: string; // đường dẫn của menu cha
  items?: Array<{
    href: string;
    label: string;
    desc?: string;
    submenu?: Array<{
      href: string;
      label: string;
    }>;
  }>;
}

export type MenuItem = LinkMenuItem | DropdownMenuItem;

/**
 * Chuyển đổi label thành slug để tạo href
 */
function labelToSlug(label: string): string {
  const slugMap: Record<string, string> = {
    "Trang chủ": "/",
    "Thể loại": "/the-loai",
    "Phim lẻ": "/phim-le",
    "Đang chiếu": "/dang-chieu",
    "Lịch chiếu": "/lich-chieu",
    "Hoàn thành": "/hoan-thanh",
    "Top 10 HHTQ": "/top-10-hhtq",
    "Tin tức": "/tin-tuc",
    "Đánh Giá Cao": "/danh-gia-cao",
    // Tin tức
    "Review phim": "/tin-tuc/review-phim",
    "Review nhân vật": "/tin-tuc/review-nhan-vat",
  };

  return (
    slugMap[label] ||
    `/${label
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")}`
  );
}

/**
 * Chuyển đổi label thành groupName
 */
function labelToGroupName(label: string): string {
  return label
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-z0-9]+/g, "");
}

/**
 * Transform menu item từ API thành format cho component
 */
export function transformMenuItem(apiItem: APIMenuItem): MenuItem {
  const uiConfig = menuUIConfigMap[apiItem.label] || {};
  const dropdownCfg = dropdownConfig[apiItem.label];
  const hasChildren = apiItem.children && apiItem.children.length > 0;

  const groupName = labelToGroupName(apiItem.label);

  // Nếu có children thì là dropdown
  if (hasChildren) {
    // Tính base path từ canonical của menu cha hoặc từ label
    const parentCanonical = apiItem.categoryDetails?.canonicalUrl?.trim();
    const parentBasePath = parentCanonical
      ? parentCanonical === "trang-chu"
        ? "/"
        : parentCanonical.startsWith("/")
          ? parentCanonical
          : `/${parentCanonical}`
      : labelToSlug(apiItem.label);

    return {
      type: "dropdown",
      label: apiItem.label,
      groupName,
      href: parentBasePath,
      icon: uiConfig.icon,
      iconAnimation: uiConfig.iconAnimation,
      gridCols: dropdownCfg?.gridCols,
      width: dropdownCfg?.width,
      items: apiItem.children.map((child) => {
        // Ưu tiên canonicalUrl nếu có
        const canonical = child.categoryDetails?.canonicalUrl?.trim();
        const canonicalSlug = (canonical || labelToSlug(child.label)).replace(
          /^\//,
          "",
        );
        const base = parentBasePath === "/" ? "" : parentBasePath;
        const childHref = `${base}/${canonicalSlug}`;

        return {
          href: childHref,
          label: child.label,
          desc: categoryDescriptions[child.label] || child.label,
          submenu:
            child.children && child.children.length > 0
              ? child.children.map((subChild) => {
                  const subCanonical =
                    subChild.categoryDetails?.canonicalUrl?.trim();
                  const subCanonicalSlug = (
                    subCanonical || labelToSlug(subChild.label)
                  ).replace(/^\//, "");
                  const subHref = `${base}/${subCanonicalSlug}`;
                  return {
                    href: subHref,
                    label: subChild.label,
                  };
                })
              : undefined,
        };
      }),
    } as DropdownMenuItem;
  }

  // Nếu không có children thì là link
  const rootCanonical = apiItem.categoryDetails?.canonicalUrl?.trim();
  const rootHref = rootCanonical
    ? rootCanonical === "trang-chu"
      ? "/"
      : rootCanonical.startsWith("/")
        ? rootCanonical
        : `/${rootCanonical}`
    : labelToSlug(apiItem.label);

  return {
    type: "link",
    href: rootHref,
    label: apiItem.label,
    mobileLabel: apiItem.label,
    mobileShortLabel: uiConfig.mobileShortLabel,
    icon: uiConfig.icon,
    iconAnimation: uiConfig.iconAnimation,
    iconColor: uiConfig.iconColor,
    gradientColor: uiConfig.gradientColor,
    groupName,
  } as LinkMenuItem;
}

/**
 * Transform toàn bộ menu tree từ API
 */
export function transformMenuTree(apiMenuTree: APIMenuItem[]): MenuItem[] {
  return apiMenuTree.map(transformMenuItem);
}
