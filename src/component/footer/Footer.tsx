"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayout } from "@/contexts/LayoutContext";
import { layoutService } from "@/services/layout";

export default function Footer() {
  const { footer, header } = useLayout();
  const logoUrl = layoutService.getLogoUrl(header);
  const logoAlt = header?.logo?.alt || "HoatHinh3D";

  return (
    <footer className="relative mt-16">
      <div className="container-custom py-2">
        <div className="relative glass rounded-2xl p-8">
          {/* Logo */}
          <div className="flex items-center justify-center border-b border-white/10 pb-6 mb-8">
            <Link href="/">
              <Image
                src={logoUrl}
                alt={logoAlt}
                width={200}
                height={55}
                className="w-[160px] sm:w-[200px] h-auto"
              />
            </Link>
          </div>

          {/* 4 Cột Footer Content từ API */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            {/* Column 1 */}
            {footer?.column1 && (
              <div
                className="footer-column text-white/80 text-sm space-y-2"
                dangerouslySetInnerHTML={{ __html: footer.column1 }}
              />
            )}

            {/* Column 2 */}
            {footer?.column2 && (
              <div
                className="footer-column text-white/80 text-sm space-y-2"
                dangerouslySetInnerHTML={{ __html: footer.column2 }}
              />
            )}

            {/* Column 3 */}
            {footer?.column3 && (
              <div
                className="footer-column text-white/80 text-sm space-y-2"
                dangerouslySetInnerHTML={{ __html: footer.column3 }}
              />
            )}

            {/* Column 4 */}
            {footer?.column4 && (
              <div
                className="footer-column text-white/80 text-sm space-y-2"
                dangerouslySetInnerHTML={{ __html: footer.column4 }}
              />
            )}
          </div>

          {/* Mạng xã hội */}
          <div className="flex items-center gap-4 justify-center border-t border-white/10 pt-6 mb-6">
            <Link
              href="https://www.facebook.com/profile.php?id=61581897436500"
              target="_blank"
              aria-label="Facebook"
              className="p-3 rounded-full glass hover:glow transition-all duration-300 w-10 h-10 flex justify-center items-center"
            >
              <i className="fab fa-facebook-f text-white text-lg"></i>
            </Link>

            <Link
              href="https://www.youtube.com/@hoathinhtrungquoccc"
              target="_blank"
              aria-label="YouTube"
              className="p-3 rounded-full glass hover:glow transition-all duration-300 w-10 h-10 flex justify-center items-center"
            >
              <i className="fab fa-youtube text-white text-lg"></i>
            </Link>

            <Link
              href="https://x.com/hoathinh3dtrung"
              target="_blank"
              aria-label="Twitter"
              className="p-3 rounded-full glass hover:glow transition-all duration-300 w-10 h-10 flex justify-center items-center"
            >
              <i className="fab fa-twitter text-white text-lg"></i>
            </Link>

            <Link
              href="https://www.instagram.com/hoathinhtrungquoc/"
              target="_blank"
              aria-label="Instagram"
              className="p-3 rounded-full glass hover:glow transition-all duration-300 w-10 h-10 flex justify-center items-center"
            >
              <i className="fab fa-instagram text-white text-lg"></i>
            </Link>

            <Link
              href="https://www.linkedin.com/in/hoathinhtrungquoc-66536838a/"
              target="_blank"
              aria-label="LinkedIn"
              className="p-3 rounded-full glass hover:glow transition-all duration-300 w-10 h-10 flex justify-center items-center"
            >
              <i className="fab fa-linkedin-in text-white text-lg"></i>
            </Link>

            <Link
              href="https://www.pinterest.com/hoathinhtrungquocc/"
              target="_blank"
              aria-label="Pinterest"
              className="p-3 rounded-full glass hover:glow transition-all duration-300 w-10 h-10 flex justify-center items-center"
            >
              <i className="fab fa-pinterest-p text-white text-lg"></i>
            </Link>
          </div>

          {/* Thông tin bản quyền */}
          <div className="text-center">
            <p className="text-white/60 text-sm">
              © {new Date().getFullYear()} {header?.title || "HoatHinh3D"} —
              All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
