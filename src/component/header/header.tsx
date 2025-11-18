import { Menu, Search } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import SearchSuggestions, {
  MovieSuggestion,
} from "@/component/main/SearchSuggestions";
import { useDebounce } from "@/hooks/useDebounce";
import { MenuItem, transformMenuTree } from "@/helpers/transformMenu";
import { MenuItem as APIMenuItem, menusService } from "@/services/menus";
import { useLayout } from "@/contexts/LayoutContext";
import { layoutService } from "@/services/layout";
import { useRouter } from "next/router";
import { searchService, SearchSuggestion } from "@/services/search";

// Fallback menu data nếu không có dữ liệu từ API (theo format API)
const fallbackMenuData: APIMenuItem[] = [];

export default function Header() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<MovieSuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [openSubmenuMobile, setOpenSubmenuMobile] = useState<string | null>(
    null,
  );
  const [openMobileMenus, setOpenMobileMenus] = useState<Set<string>>(
    new Set(),
  );
  const [menuData, setMenuData] = useState<APIMenuItem[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  // Get header data từ context
  const { header } = useLayout();
  const logoUrl = layoutService.getLogoUrl(header);
  const logoAlt = header?.logo?.alt;
  const logoTitle = header?.logo?.title || header?.title;

  // Debounce search query
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      router.push(`/tim-kiem?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const closeSuggestions = () => {
    setShowSuggestions(false);
  };

  // Helper functions để quản lý mobile menu states
  const toggleMobileMenu = (menuId: string) => {
    setOpenMobileMenus((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(menuId)) {
        newSet.delete(menuId);
        // Đóng tất cả submenu khi đóng menu chính
        setOpenSubmenuMobile(null);
      } else {
        // Đóng tất cả menu khác trước khi mở menu mới
        newSet.clear();
        newSet.add(menuId);
        setOpenSubmenuMobile(null);
      }
      return newSet;
    });
  };

  const isMobileMenuOpen = (menuId: string) => {
    return openMobileMenus.has(menuId);
  };
  const [isMobile, setIsMobile] = useState(false);
  const [isHome, setIsHome] = useState(false);
  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);
  useEffect(() => {
    setIsHome(router.pathname === "/");
  }, [router.pathname]);
  // Fetch menu data từ API
  useEffect(() => {
    const fetchMenuData = async () => {
      try {
        const response = await menusService.getMenuTreeWithDetails();

        setMenuData(response.data?.menuTree || []);
      } catch {
        setMenuData(fallbackMenuData);
      }
    };

    setMenuData(fallbackMenuData);
    fetchMenuData();
  }, []);

  // Transform menu data từ API hoặc fallback
  const navMenuItems: MenuItem[] = useMemo(() => {
    return transformMenuTree(menuData.length > 0 ? menuData : fallbackMenuData);
  }, [menuData]);

  // Fetch suggestions when debounced query changes
  useEffect(() => {
    if (debouncedSearchQuery.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const fetchSuggestions = async () => {
      setIsLoadingSuggestions(true);
      try {
        const response = await searchService.getSearchSuggestions(
          debouncedSearchQuery.trim(),
          5,
        );

        // Check if response and data exist
        if (response && response.data && response.data.movies) {
          // Transform API data to component format
          const transformedSuggestions: MovieSuggestion[] =
            response.data.movies.map((item: SearchSuggestion) => ({
              id: item._id,
              title: item.title,
              originalTitle: item.origin_name,
              slug: item.slug,
              image: item.image.url,
              year: item.year,
              type: item.category[0]?.name || item.type,
            }));

          setSuggestions(transformedSuggestions);
          setShowSuggestions(true);
        } else {
          console.warn("Invalid response structure:", response);
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } catch (error) {
        console.error("Error fetching suggestions:", error);
        setSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setIsLoadingSuggestions(false);
      }
    };

    fetchSuggestions();
  }, [debouncedSearchQuery]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Nếu chưa có dữ liệu menu (lần đầu load), hiển thị shimmer loading
  if (menuData.length === 0) {
    return (
      <header className="w-full bg-gradient-to-b from-[#0a0a0a] via-[#0a0a0a]/98 to-[#0a0a0a]/95 backdrop-blur-xl sticky top-0 z-50 border-b border-white/10 shadow-lg shadow-primary/5">
        {/* Desktop Shimmer Layout */}
        <div id="header-mobile" className="hidden md:block">
          {/* Top bar shimmer */}
          <div className="container-custom mx-auto flex items-center justify-between px-4 py-4">
            {/* Logo shimmer */}
            <div className="flex items-center flex-shrink-0">
              <div className="w-[180px] h-[40px] bg-white/10 rounded-lg shimmer"></div>
            </div>

            {/* Search bar shimmer - centered */}
            <div className="flex-1 max-w-2xl mx-8">
              <div className="w-full h-[48px] bg-white/10 rounded-full shimmer"></div>
            </div>

            {/* Empty space shimmer */}
            <div className="flex-shrink-0 w-[180px]"></div>
          </div>

          {/* Navigation shimmer */}
          <div className="glass border-t border-white/10">
            <div className="container-custom mx-auto px-2 md:px-4 lg:px-6">
              <div className="flex flex-wrap justify-start gap-0">
                {Array.from({ length: 8 }, (_, i) => (
                  <div
                    key={i}
                    className="flex items-center px-3 lg:px-4 py-2.5"
                  >
                    <div className="w-4 h-4 bg-white/10 rounded shimmer mr-1 lg:mr-1.5"></div>
                    <div className="w-16 lg:w-20 h-4 bg-white/10 rounded shimmer"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Shimmer Layout */}
        <div className="block md:hidden">
          {/* Top bar shimmer */}
          <div className="flex items-center justify-between px-4 py-3">
            {/* Logo shimmer */}
            <div className="flex-shrink-0">
              <div className="w-[140px] h-[35px] bg-white/10 rounded shimmer"></div>
            </div>

            {/* Buttons shimmer */}
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-white/10 rounded-xl shimmer"></div>
              <div className="w-10 h-10 bg-white/10 rounded-xl shimmer"></div>
            </div>
          </div>
        </div>

        {/* Shimmer CSS */}
        <style jsx>{`
          .shimmer {
            background: linear-gradient(
              90deg,
              rgba(255, 255, 255, 0.1) 0%,
              rgba(255, 255, 255, 0.2) 50%,
              rgba(255, 255, 255, 0.1) 100%
            );
            background-size: 200% 100%;
            animation: shimmer 2s infinite;
          }

          @keyframes shimmer {
            0% {
              background-position: -200% 0;
            }
            100% {
              background-position: 200% 0;
            }
          }
        `}</style>
      </header>
    );
  }
  return (
    <header className="w-full bg-gradient-to-b from-[#0a0a0a] via-[#0a0a0a]/98 to-[#0a0a0a]/95 backdrop-blur-xl sticky top-0 z-50 border-b border-white/10 shadow-lg shadow-primary/5">
      {/* Mobile Layout */}
      <div className="block md:hidden ">
        {/* Top bar with logo and buttons */}
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between px-4 py-3">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              <Image
                src={logoUrl}
                alt={logoAlt || ""}
                title={logoTitle}
                width={header?.logo?.width || 150}
                height={header?.logo?.height || 80}
                className=" transition-transform duration-300 hover:scale-105"
              />
            </Link>

            {/* Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2.5 rounded-xl glass border border-white/10 hover:bg-white/10 hover:border-primary/40 transition-all duration-300 group"
                aria-label="Tìm kiếm"
              >
                <Search
                  size={18}
                  className="text-white/80 group-hover:text-primary group-hover:scale-110 transition-all duration-300"
                />
              </button>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2.5 rounded-xl glass border border-white/10 hover:bg-white/10 hover:border-primary/40 transition-all duration-300 group"
                aria-label="Menu"
              >
                <Menu
                  size={18}
                  className={`text-white/80 group-hover:text-primary transition-all duration-300 ${
                    menuOpen ? "rotate-90" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
        {isMobile && isHome && (
          <h1 className="font-bold !text-[12px] text-white/80 p-2">
            Hoạt Hình Trung Quốc - Xem Phim Hoạt Hình 3D | HH3DTQ
          </h1>
        )}

        {/* Search Box Mobile */}
        {searchOpen && (
          <div
            className="px-4 pb-3 animate-in slide-in-from-top-2 fade-in duration-300"
            ref={searchRef}
          >
            <div className="glass rounded-xl p-3 border border-white/10">
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.trim().length >= 2) {
                      setShowSuggestions(true);
                    }
                  }}
                  onFocus={() => {
                    if (
                      searchQuery.trim().length >= 2 &&
                      suggestions.length > 0
                    ) {
                      setShowSuggestions(true);
                    }
                  }}
                  placeholder="Tìm kiếm phim..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm placeholder-white/40 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all duration-300"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-primary to-accent rounded-lg text-white text-sm font-semibold hover:shadow-lg hover:shadow-primary/30 hover:scale-105 active:scale-95 transition-all duration-300"
                >
                  Tìm
                </button>
              </form>

              {/* Suggestions - Mobile */}
              {showSuggestions && (
                <div className="relative mt-2">
                  <SearchSuggestions
                    suggestions={suggestions}
                    isLoading={isLoadingSuggestions}
                    onSelect={closeSuggestions}
                    searchQuery={searchQuery}
                  />
                </div>
              )}
            </div>
          </div>
        )}
        {/* Mobile dropdown menu */}
        {menuOpen && (
          <div className="px-4 pb-3 animate-in slide-in-from-top-3 fade-in duration-300">
            <div className="glass border border-white/10 rounded-xl overflow-hidden max-h-[calc(100vh-180px)]">
              <ul className="flex flex-col text-sm text-white overflow-y-auto max-h-[calc(100vh-180px)]">
                {/* Dynamic Menu Items từ API */}
                {navMenuItems.map((menuItem) => {
                  if (menuItem.type === "link") {
                    return (
                      <li key={menuItem.groupName}>
                        <Link
                          href={menuItem.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 border-b border-white/5 hover:bg-gradient-to-r hover:from-primary/10 hover:to-accent/10 hover:border-primary/20 transition-all duration-300 group"
                        >
                          {menuItem.icon && (
                            <menuItem.icon
                              size={18}
                              className="text-white/60 group-hover:text-primary group-hover:scale-110 transition-all duration-300"
                            />
                          )}
                          <span className="font-medium group-hover:translate-x-1 transition-transform duration-300">
                            {menuItem.label}
                          </span>
                        </Link>
                      </li>
                    );
                  }

                  // Menu item có submenu
                  return (
                    <li
                      key={menuItem.groupName}
                      className="relative border-b border-white/5"
                    >
                      <div className="flex items-center w-full">
                        {/* Nút menu chính - chuyển trang */}
                        <button
                          onClick={() => {
                            router.push(menuItem.href || "/");
                            setMenuOpen(false);
                          }}
                          className="flex-1 flex items-center gap-3 px-4 py-3 hover:bg-gradient-to-r hover:from-primary/10 hover:to-accent/10 transition-all duration-300 group"
                        >
                          {menuItem.icon && (
                            <menuItem.icon
                              size={18}
                              className="text-white/60 group-hover:text-primary group-hover:scale-110 transition-all duration-300"
                            />
                          )}
                          <span className="font-medium group-hover:translate-x-1 transition-transform duration-300">
                            {menuItem.label}
                          </span>
                        </button>

                        {/* Nút dropdown - toggle submenu */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleMobileMenu(menuItem.groupName);
                          }}
                          className="px-4 py-3 hover:bg-primary/20 transition-all duration-300 group/arrow"
                        >
                          <svg
                            className={`w-4 h-4 text-white/60 group-hover/arrow:text-primary transform transition-all duration-300 ${
                              isMobileMenuOpen(menuItem.groupName)
                                ? "rotate-180"
                                : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </button>
                      </div>

                      {/* Submenu dropdown */}
                      <div
                        className={`overflow-hidden transition-all duration-300 bg-black/20 ${
                          isMobileMenuOpen(menuItem.groupName)
                            ? "max-h-[500px]"
                            : "max-h-0"
                        }`}
                      >
                        <ul className="py-2">
                          {menuItem.items?.map((item, index) => (
                            <li
                              key={item.href}
                              style={{
                                animation: isMobileMenuOpen(menuItem.groupName)
                                  ? `fadeIn 200ms ease-out ${index * 30}ms both`
                                  : "none",
                              }}
                            >
                              {item.submenu ? (
                                // Item có submenu cấp 3
                                <div>
                                  <button
                                    onClick={() =>
                                      setOpenSubmenuMobile(
                                        openSubmenuMobile === item.href
                                          ? null
                                          : item.href,
                                      )
                                    }
                                    className="w-full flex items-center justify-between gap-2 px-6 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 transition-all duration-300 relative group/sub"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="w-1 h-1 rounded-full bg-white/30 group-hover/sub:bg-primary group-hover/sub:scale-150 transition-all duration-300"></span>
                                      <span>{item.label}</span>
                                    </div>
                                    <svg
                                      className={`w-3 h-3 text-white/40 group-hover/sub:text-primary transition-all duration-300 ${
                                        openSubmenuMobile === item.href
                                          ? "rotate-90"
                                          : ""
                                      }`}
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                      strokeWidth={2.5}
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M9 5l7 7-7 7"
                                      />
                                    </svg>
                                  </button>

                                  {/* Submenu cấp 3 */}
                                  <div
                                    className={`overflow-hidden transition-all duration-300 ${
                                      openSubmenuMobile === item.href
                                        ? "max-h-[300px]"
                                        : "max-h-0"
                                    }`}
                                  >
                                    <ul className="py-1 pl-4 bg-black/30">
                                      {item.submenu.map((subItem, subIndex) => (
                                        <li
                                          key={subItem.href}
                                          style={{
                                            animation:
                                              openSubmenuMobile === item.href
                                                ? `fadeIn 200ms ease-out ${
                                                    subIndex * 40
                                                  }ms both`
                                                : "none",
                                          }}
                                        >
                                          <Link
                                            href={subItem.href}
                                            onClick={() => {
                                              setOpenSubmenuMobile(null);
                                              setOpenMobileMenus(new Set());
                                              setMenuOpen(false);
                                            }}
                                            className="flex items-center gap-2 px-6 py-2 text-xs text-white/60 hover:text-white hover:bg-gradient-to-r hover:from-primary/10 hover:to-accent/10 rounded-lg mx-2 transition-all duration-300 group/subsub"
                                          >
                                            <span className="w-0.5 h-0.5 rounded-full bg-white/20 group-hover/subsub:bg-accent group-hover/subsub:scale-[200%] transition-all duration-300"></span>
                                            <span className="group-hover/subsub:translate-x-1 transition-transform duration-300">
                                              {subItem.label}
                                            </span>
                                          </Link>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              ) : (
                                // Item không có submenu
                                <Link
                                  href={item.href}
                                  onClick={() => {
                                    setOpenMobileMenus(new Set());
                                    setMenuOpen(false);
                                  }}
                                  className="flex items-center gap-2 px-6 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 hover:translate-x-1 transition-all duration-300 relative group/sub"
                                >
                                  <span className="w-1 h-1 rounded-full bg-white/30 group-hover/sub:bg-primary group-hover/sub:scale-150 transition-all duration-300"></span>
                                  <span>{item.label}</span>
                                </Link>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Layout */}
      <div id="header-desktop" className="hidden md:block">
        {/* Top bar */}
        <div className="container-custom mx-auto flex items-center justify-between px-4 py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center flex-shrink-0">
            <Image
              src={logoUrl}
              alt={logoAlt || ""}
              title={logoTitle}
              width={header?.logo?.width || 150}
              height={header?.logo?.height || 80}
              priority
            />
          </Link>

          {/* Search bar - centered */}
          <div className="flex-1 flex flex-col justify-center items-center gap-3 max-w-2xl">
            <div className="flex-1 w-full relative flex-col" ref={searchRef}>
              <form onSubmit={handleSearch} className="relative w-full">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none z-10 transition-colors duration-200">
                  <Search size={20} />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.trim().length >= 2) {
                      setShowSuggestions(true);
                    }
                  }}
                  onFocus={() => {
                    if (
                      searchQuery.trim().length >= 2 &&
                      suggestions.length > 0
                    ) {
                      setShowSuggestions(true);
                    }
                  }}
                  placeholder="Tìm kiếm phim hoạt hình..."
                  className="w-full rounded-full glass border border-white/10 pl-12 pr-4 py-3 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 hover:border-white/20 transition-[border-color] duration-200"
                />
              </form>
              {/* Suggestions - Desktop */}
              {showSuggestions && (
                <SearchSuggestions
                  suggestions={suggestions}
                  isLoading={isLoadingSuggestions}
                  onSelect={closeSuggestions}
                  searchQuery={searchQuery}
                />
              )}
            </div>
            {!isMobile && isHome && (
              <h1 className="!text-[15px] text-white/80 font-[400]">
                Hoạt Hình Trung Quốc - Xem Phim Hoạt Hình 3D | HH3DTQ
              </h1>
            )}
          </div>

          {/* Empty space for balance */}
          <div className="flex-shrink-0 w-[180px]"></div>
        </div>

        {/* Desktop nav */}
        <nav className="glass border-t border-white/10">
          <div className="container-custom mx-auto px-2 md:px-4 lg:px-6 ">
            <NavigationMenu>
              <NavigationMenuList className="flex-wrap justify-start gap-0">
                {navMenuItems.map((menuItem) => {
                  // Check if current route matches this menu item (including child routes)
                  const isActive = menuItem.href && (
                    router.pathname === menuItem.href || 
                    (menuItem.href !== '/' && router.pathname.includes(menuItem.href))
                  );
                  
                  return (
                    <NavigationMenuItem key={menuItem.groupName}>
                    {menuItem.type === "link" ? (
                      <NavigationMenuLink asChild>
                        <Link
                          href={menuItem.href}
                          className={`group/${menuItem.groupName} inline-flex items-center justify-center px-3 lg:px-4 py-2.5 text-xs lg:text-sm font-medium ${
                            isActive 
                              ? 'text-white' 
                              : 'text-white/70'
                          } hover:text-white relative rounded-lg transition-colors duration-200`}
                        >
                          <span
                            className={`absolute bottom-0 left-1/2 -translate-x-1/2 ${
                              isActive ? 'w-4/5' : 'w-0'
                            } h-0.5 bg-gradient-to-r ${
                              menuItem.gradientColor || "from-primary to-accent"
                            } group-hover/${
                              menuItem.groupName
                            }:w-4/5 transition-all duration-200`}
                          ></span>
                          {menuItem.icon && (
                            <menuItem.icon
                              size={14}
                              className={`mr-1 lg:mr-1.5 transition-transform duration-200 ${
                                menuItem.iconAnimation || ""
                              } ${isActive ? 'text-primary' : menuItem.iconColor || ""}`}
                            />
                          )}
                          <span className="hidden lg:inline relative z-10 !text-[16px]">
                            {menuItem.label}
                          </span>
                          {menuItem.mobileShortLabel && (
                            <span className="lg:hidden relative z-10">
                              {menuItem.mobileShortLabel}
                            </span>
                          )}
                          {!menuItem.mobileShortLabel && menuItem.label && (
                            <span className="lg:hidden relative z-10">
                              {menuItem.label}
                            </span>
                          )}
                        </Link>
                      </NavigationMenuLink>
                    ) : (
                      <>
                        <NavigationMenuTrigger
                          onClick={() => router.push(menuItem.href || "/")}
                          className={`group/${menuItem.groupName} text-xs lg:text-sm px-3 lg:px-4 py-2.5 ${
                            isActive 
                              ? 'text-white' 
                              : 'text-white/70'
                          } hover:text-white relative rounded-lg transition-colors duration-200 data-[state=open]:text-white`}
                        >
                          <span
                            className={`absolute bottom-0 left-1/2 -translate-x-1/2 ${
                              isActive ? 'w-4/5' : 'w-0'
                            } h-0.5 bg-gradient-to-r from-primary to-accent group-hover/${menuItem.groupName}:w-4/5 data-[state=open]:w-4/5 transition-all duration-200`}
                          ></span>
                          {menuItem.icon && (
                            <menuItem.icon
                              size={14}
                              className={`mr-1 lg:mr-1.5 transition-transform duration-200 ${
                                menuItem.iconAnimation || ""
                              } ${isActive ? 'text-primary' : ''}`}
                            />
                          )}
                          <span className="relative z-10 !text-[16px]">
                            {menuItem.label}
                          </span>
                        </NavigationMenuTrigger>
                        <NavigationMenuContent>
                          <ul
                            className={`grid ${menuItem.width} gap-2 p-3 ${
                              menuItem.gridCols
                                ? `md:grid-cols-${menuItem.gridCols}`
                                : ""
                            } md:gap-3 md:p-4`}
                          >
                            {menuItem.items?.map((item) => (
                              <ListItemWithSubmenu
                                key={item.href}
                                title={item.label}
                                href={item.href}
                                submenu={item.submenu}
                              >
                                {item.desc}
                              </ListItemWithSubmenu>
                            ))}
                          </ul>
                        </NavigationMenuContent>
                      </>
                    )}
                  </NavigationMenuItem>
                  );
                })}
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        </nav>
      </div>
    </header>
  );
}

// Global ref để track submenu hiện tại
let currentOpenSubmenu: (() => void) | null = null;

// ListItemWithSubmenu component với submenu cấp 3
function ListItemWithSubmenu({
  title,
  children,
  href,
  submenu,
  ...props
}: React.ComponentPropsWithoutRef<"li"> & {
  href: string;
  title: string;
  submenu?: { href: string; label: string }[];
}) {
  const [showSubmenu, setShowSubmenu] = React.useState(false);
  const itemRef = React.useRef<HTMLDivElement>(null);
  const [submenuPosition, setSubmenuPosition] = React.useState({
    top: 0,
    left: 0,
  });
  const hideTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    if (showSubmenu && itemRef.current) {
      const rect = itemRef.current.getBoundingClientRect();
      setSubmenuPosition({
        top: rect.bottom - 130, // Căn ngang với item cha
        left: rect.right + 5, // 5px bên phải item cha
      });
    }
  }, [showSubmenu]);

  const closeSubmenu = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    setShowSubmenu(false);
  };

  const handleMouseEnter = () => {
    // Đóng submenu cũ nếu có
    if (currentOpenSubmenu && currentOpenSubmenu !== closeSubmenu) {
      currentOpenSubmenu();
    }

    // Mở submenu mới
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    setShowSubmenu(true);

    // Lưu reference để đóng sau
    if (submenu && submenu.length > 0) {
      currentOpenSubmenu = closeSubmenu;
    }
  };

  const handleMouseLeave = () => {
    hideTimeoutRef.current = setTimeout(() => {
      setShowSubmenu(false);
      if (currentOpenSubmenu === closeSubmenu) {
        currentOpenSubmenu = null;
      }
    }, 300); // 300ms delay - nhanh và responsive
  };

  React.useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, []);

  return (
    <li
      {...props}
      className="relative group/listitem"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative" ref={itemRef}>
        <NavigationMenuLink asChild>
          <Link
            href={href}
            className="group/item block select-none space-y-1 rounded-xl p-3 leading-none no-underline outline-none relative"
            style={{
              transition: "all 300ms cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            <span
              className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/5 via-primary/3 to-accent/5 opacity-0 group-hover/item:opacity-100"
              style={{
                transition: "opacity 300ms cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            ></span>
            <span
              className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-primary to-accent group-hover/item:w-full rounded-full"
              style={{
                transition: "width 350ms cubic-bezier(0.34, 1.56, 0.64, 1)",
              }}
            ></span>
            <div className="flex items-center justify-between gap-2 relative z-10">
              <div
                className="text-sm font-bold leading-none text-white/90 group-hover/item:text-white"
                style={{
                  transition: "color 300ms cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              >
                {title}
              </div>
              {submenu && submenu.length > 0 && (
                <svg
                  className="w-3.5 h-3.5 text-white/40 group-hover/item:text-primary group-hover/item:scale-110"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  style={{
                    transition: "all 300ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              )}
            </div>
            <p
              className="line-clamp-2 text-xs leading-snug text-white/50 group-hover/item:text-white/70 relative z-10"
              style={{
                transition: "color 300ms cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              {children}
            </p>
          </Link>
        </NavigationMenuLink>
      </div>

      {/* Submenu cấp 3 - Bên phải item cha */}
      {submenu && submenu.length > 0 && showSubmenu && (
        <div
          className="fixed glass border border-white/10 rounded-xl p-2.5 shadow-2xl z-[9999] animate-in fade-in slide-in-from-left-2"
          style={{
            top: `${submenuPosition.top}px`,
            left: `${submenuPosition.left}px`,
            minWidth: "220px",
            maxWidth: "280px",
            background:
              "linear-gradient(135deg, rgba(10, 10, 10, 0.96) 0%, rgba(15, 15, 15, 0.96) 100%)",
            backdropFilter: "blur(24px) saturate(180%)",
            boxShadow:
              "0 20px 60px rgba(0,0,0,0.6), 0 0 30px rgba(99, 102, 241, 0.15), inset 0 1px 0 rgba(255,255,255,0.1)",
            animationDuration: "250ms",
            animationTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <ul className="space-y-0.5">
            {submenu.map((subItem, index) => (
              <li
                key={subItem.href}
                style={{
                  animation: `fadeIn 300ms ease-out ${index * 40}ms both`,
                }}
              >
                <Link
                  href={subItem.href}
                  className="group/sub block px-3.5 py-2.5 text-xs font-medium text-white/85 hover:text-white rounded-lg relative overflow-hidden"
                  style={{
                    transition: "all 350ms cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                >
                  {/* Background gradient overlay */}
                  <span
                    className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/10 to-accent/10 opacity-0 group-hover/sub:opacity-100 rounded-lg"
                    style={{
                      transition: "opacity 350ms cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                  ></span>

                  {/* Border glow effect */}
                  <span
                    className="absolute inset-0 rounded-lg border border-white/0 group-hover/sub:border-primary/50 group-hover/sub:shadow-lg group-hover/sub:shadow-primary/20"
                    style={{
                      transition: "all 350ms cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                  ></span>

                  {/* Shine effect on hover */}
                  <span
                    className="absolute inset-0 -translate-x-full group-hover/sub:translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent"
                    style={{
                      transition:
                        "transform 600ms cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                  ></span>

                  {/* Text with underline */}
                  <span className="relative z-10 block">
                    <span
                      className="inline-block group-hover/sub:translate-x-1"
                      style={{
                        transition:
                          "transform 350ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                      }}
                    >
                      {subItem.label}
                    </span>
                    <span
                      className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-gradient-to-r from-primary via-primary to-accent group-hover/sub:w-full rounded-full"
                      style={{
                        transition:
                          "width 400ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                      }}
                    ></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}
