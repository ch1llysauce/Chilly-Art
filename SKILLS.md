# SKILLS.md — AI Assistant Guidance & Project Workflows

Operational reference for developers and AI coding assistants working on **Chilly.art** (`chilly-art`).

> **Antigravity Skill Integration**: When creating or modifying UI, copy, or styles, also follow the workspace skill at [.agents/skills/anti-ai-slop/SKILL.md](.agents/skills/anti-ai-slop/SKILL.md) and its checklist in [.agents/skills/anti-ai-slop/references/audit-checklist.md](.agents/skills/anti-ai-slop/references/audit-checklist.md).

---

## 1. Project Stack & File Map

- **Framework**: React `18.3.1` + Vite `6.0.7` (`@vitejs/plugin-react`), JavaScript (`.jsx`/`.js`).
- **Icons**: `lucide-react` (plus custom inline `InstagramIcon` and `YouTubeIcon` in `src/components/Footer.jsx`).
- **Styling**: Single design-system stylesheet at [src/styles/gallery.css](src/styles/gallery.css) using `:root` CSS custom properties (no Tailwind CSS).
- **Entry & Shell**:
  - [index.html](index.html) — Google Fonts (`DM Sans`, `IBM Plex Mono`), metadata, favicon (`/favicon.svg`).
  - [src/main.jsx](src/main.jsx) — React root mount + CSS import.
  - [src/App.jsx](src/App.jsx) — Hash routing (`#/` Home with Hero + 1-row randomized marquee, `#/gallery` full All Renders browser), category/media/search state, theme persistence, lightbox state, back-to-top trigger.
- **Components**:
  - [src/components/Navbar.jsx](src/components/Navbar.jsx) — Fixed scroll-aware header, `[C]` `LogoMark`, theme toggle, and mobile drawer.
  - [src/components/LogoMark.jsx](src/components/LogoMark.jsx) — Theme-aware `[C]` viewfinder SVG mark + `Chilly.art` wordmark.
  - [src/components/Hero.jsx](src/components/Hero.jsx) — Intro copy, live stat pills, auto-rotating Spotlight Card.
  - [src/components/ArtworkCard.jsx](src/components/ArtworkCard.jsx) — Lazy-loaded masonry card with skeleton shimmer and tool chips.
  - [src/components/Lightbox.jsx](src/components/Lightbox.jsx) — Fullscreen image/video viewer with keyboard navigation.
  - [src/components/Footer.jsx](src/components/Footer.jsx) — Software stack (`SOFTWARE_TOOLS`), social links (`SOCIAL_LINKS`), attribution.
- **Data**:
  - [src/data/artworks.js](src/data/artworks.js) — `CATEGORIES`, `ARTWORKS`, `SOFTWARE_TOOLS`, `SOCIAL_LINKS`, and `getThumbUrl`.

---

## 2. Core Workflows & Skills

### Workflow A: Adding or Updating an Artwork
1. Open [src/data/artworks.js](src/data/artworks.js).
2. Add or edit an entry inside `ARTWORKS` under the matching category comment block (`interior`, `environment`, `space`, `donuts`, `miscellaneous`) using this schema:
   ```js
   {
     id: 'environment-8',           // unique sequential kebab-case ID
     title: 'Scene Title',          // 2-4 words, grounded
     subtitle: 'Short Render Note', // concise technique/lighting summary
     category: 'environment',       // matches CATEGORIES[].id (not 'all')
     type: 'image',                 // 'image' | 'video'
     image: `${IMG_BASE}/...`,      // Cloudinary image/poster URL
     video: `${VID_BASE}/...`,      // required when type === 'video'
     accent: '11, 195, 241',        // RGB triplet string matching dominant mood
     tools: ['Blender'],            // subset of ['Blender', 'After Effects', 'Premiere Pro']
   }
   ```
3. Verify the `category` ID exists in `CATEGORIES` and `type === 'video'` entries include both `image` (poster) and `video`.

### Workflow B: UI, Component, or Style Edits
1. Read [DESIGN.md](DESIGN.md) and [ANTI_AI.md](ANTI_AI.md) before modifying layout, colors, or copy.
2. Place all new styles in [src/styles/gallery.css](src/styles/gallery.css) using existing CSS custom properties (`--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`, `--brand`, `--font-display`, `--font-body`).
3. Keep `ArtworkCard.jsx`, `Hero.jsx`, and `Lightbox.jsx` using `getThumbUrl` for card/spotlight thumbnails and full `artwork.image` / `artwork.video` inside `Lightbox.jsx`.
4. Check mobile responsiveness (`<= 768px` and `<= 1024px`) whenever touching grids, bars, or modals.

### Workflow C: Verification Before Finishing
1. Run `npm run build` in the project root and confirm Vite builds cleanly (`dist/`).
2. Confirm no console errors, broken Cloudinary URL patterns, or unstyled elements on mobile widths.

---

## 3. Guardrails for AI Assistants

- **Do not introduce Tailwind or extra UI libraries** unless explicitly requested; the project is intentionally lightweight vanilla CSS + React.
- **Do not hardcode counts** anywhere in `Hero.jsx` or `App.jsx`; keep category and media counts computed from `ARTWORKS`.
- **Do not alter `src/assets/logos/*` references** without updating `LOGOS` in [src/components/Footer.jsx](src/components/Footer.jsx).
- **Preserve existing comments and artwork ordering** in [src/data/artworks.js](src/data/artworks.js).
