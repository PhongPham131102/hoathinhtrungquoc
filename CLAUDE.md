# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is **hoathinh3d** - a Next.js 15 client application for a Vietnamese anime (hoạt hình) streaming website. The site focuses on Chinese 3D animation content with Vietnamese subtitles, featuring categories like Huyền Huyễn (fantasy), Xuyên Không (time travel), Trùng Sinh (reincarnation), and more.

## Development Commands

```bash
# Development server with Turbopack
npm run dev

# Production build with Turbopack
npm run build

# Start production server on port 3005
npm start

# Run linter
npm run lint
```

## Tech Stack

- **Framework**: Next.js 15.5.4 (Pages Router, not App Router)
- **React**: 19.1.0
- **TypeScript**: Strict mode enabled
- **Styling**: Tailwind CSS 4.x with PostCSS
- **Video Player**: HLS.js for adaptive streaming
- **UI Components**: Swiper for carousels, FontAwesome icons, lucide-react
- **Build Tool**: Turbopack

## Architecture

### Routing Structure (Pages Router)

The app uses Next.js Pages Router with catch-all routes for dynamic content:

- `/` - Homepage with trending slides, daily schedule, and movie grid
- `/[...slug]` - Dynamic movie listing pages filtered by slug (e.g., `/phim-le`, `/dang-chieu`, `/top-10-hhtq`)
- `/thong-tin-phim-hoat-hinh/[...slug]` - Movie information pages with episode lists and details
- `/xem-hoat-hinh/[...slug]` - Video player pages for watching episodes
- `/lich-chieu/` - Broadcast schedule page
- `/lich-su/` - Watch history page

### Component Organization

```
src/
├── component/
│   ├── header/       # Header with navigation and login trigger
│   ├── footer/       # Footer component
│   └── main/         # Main content components
│       ├── Movies.tsx              # Movie grid with filtering and pagination
│       ├── TrendingSlide.tsx       # Hero carousel for trending content
│       ├── VideoPlayerInfo.tsx     # Video player metadata display
│       ├── EpisodeList.tsx         # Episode selection component
│       ├── Day.tsx / DayTabs.tsx   # Daily schedule components
│       ├── LoginModal.tsx          # Login/auth modal
│       └── Marquee.tsx             # Scrolling announcement banner
├── helpers/
│   └── mapSlug.tsx   # Maps URL slugs to Vietnamese category titles
└── pages/
    └── _app.tsx      # Root app with layout (Header, Footer, LoginModal)
```

### Key Patterns

**Slug Mapping System**: The `MapSlug` helper function in [src/helpers/mapSlug.tsx](src/helpers/mapSlug.tsx) converts URL-friendly slugs to Vietnamese display titles:

- `phim-le` → "Phim Lẻ" (Movies)
- `dang-chieu` → "Phim Đang Chiếu" (Currently Airing)
- `top-10-hhtq` → "Top 10 HH3D"
- `huyen-huyen` → "Huyền Huyễn" (Fantasy)
- etc.

**Video Streaming**: Uses HLS.js for adaptive streaming with fallback for native HLS support (Safari). See [src/pages/xem-hoat-hinh/[...slug].tsx](src/pages/xem-hoat-hinh/[...slug].tsx) for implementation.

**Image Optimization**: All images use Next.js `<Image>` component with the domain `hoathinh3d.gg` whitelisted in [next.config.ts](next.config.ts).

**Styling Conventions**: Extensive use of Tailwind utility classes with custom gradients for Vietnamese aesthetic (gold/red gradients for titles, blue gradients for CTAs). Dark theme with `#1c1c1c`, `#1f2021`, `#292929` backgrounds.

**Client Components**: Most components use `"use client"` directive as they require interactivity (video controls, modals, tabs, carousels).

## Path Aliases

TypeScript is configured with `@/*` alias mapping to `./src/*`. Always use this alias for imports:

```typescript
import Header from "@/component/header/header";
import { MapSlug } from "@/helpers/mapSlug";
```

## Important Configuration

- **Production Port**: The app runs on port 3005 in production (see [package.json](package.json))
- **ESLint**: Uses Next.js core-web-vitals and TypeScript configs
- **Strict TypeScript**: Enabled, but some files use `@typescript-eslint/no-explicit-any` for flexibility
- **Turbopack**: Used for both dev and build for faster compilation

## Content Categories

The site organizes content by Vietnamese anime genre slugs. When adding new categories, update the `MapSlug` function with both the slug and Vietnamese title.

Common categories:

- Status: `phim-le` (movies), `dang-chieu` (airing), `hoan-thanh` (completed)
- Genres: `huyen-huyen`, `xuyen-khong`, `trung-sinh`, `tien-hiep`, `co-trang`, `kiem-hiep`, `hai-huoc`, `hien-dai`
- Special: `top-10-hhtq`, `danh-gia-cao` (highly rated)
