# Design System & Visual Spec (`Chilly.art`)

This document defines the visual language, CSS tokens, layout rhythm, and component craft for **Chilly.art** (by `chillysauce`) so every update feels intentional, gallery-grade, and cohesive.

---

## 1. Aesthetic Direction

**Dark-First Dual-Theme Gallery Stage.** Dark mode (`#06080e`) is the default so glowing 3D renders pop, while Light mode (`[data-theme='light']`, `#f8fafc`) offers a clean exhibition-catalog view. Accent color comes primarily from each artwork's own `--accent` RGB value rather than loud, uniform chrome.

### Core CSS Tokens (`src/styles/gallery.css`)

| Token | Dark (Default) | Light (`[data-theme='light']`) | Role |
| :--- | :--- | :--- | :--- |
| `--bg` | `#06080e` | `#f8fafc` | Primary page canvas (synced with `<meta name="theme-color">`) |
| `--surface` | `#0d121d` | `#ffffff` | Cards, search input, media toggle, category pills, mobile drawer |
| `--surface-2` | `#121929` | `#f1f5f9` | Elevated interactive states (hover pills, back-to-top hover) |
| `--border` | `rgba(255, 255, 255, 0.08)` | `rgba(15, 23, 42, 0.09)` | Default `1px` structural border |
| `--border-strong` | `rgba(255, 255, 255, 0.16)` | `rgba(15, 23, 42, 0.18)` | Hover borders, modal/drawer frames, ghost button outline |
| `--text` | `#f3f6fc` | `#0f172a` | Headings, active labels, primary UI text |
| `--text-muted` | `#9aa7bd` | `#475569` | Subtitles, descriptions, inactive controls |
| `--text-dim` | `#6f7c93` | `#64748b` | Metadata, roles, search placeholders, footer captions |
| `--brand` | `#0bc3f1` | `#0284c7` | Primary accent, active tabs, primary CTA, icons, spinner |
| `--brand-2` | `#3b82f6` | `#2563eb` | Secondary blue accent reserved for subtle highlights |
| `--radius-sm` | `8px` | `8px` | Small buttons, nav links, theme toggle, drawer controls |
| `--radius-md` | `12px` | `12px` | Artwork cards, pipeline items, lightbox media, mobile drawer |
| `--radius-lg` | `16px` | `16px` | Spotlight card and empty state container |

### Per-Artwork Accent & Glow Budget
- Every artwork in `src/data/artworks.js` defines an RGB triplet (`accent: 'r, g, b'`), applied via inline `--accent` CSS custom property.
- **Allowed `--accent` glow locations**:
  1. `.spotlight-glow` (image-based multi-color halo around the Hero Spotlight card) + `.spotlight-card` hover/frame shadow
  2. `.art-card:hover` / `:focus-visible` border and subtle glow
  3. `.lightbox__backdrop-glow` and `.lightbox__media`
  4. `.pipeline-item:hover` border highlight
- **Do not** add competing neon blurs, rainbow borders, or pulsing glows to text blocks, category pills, or static layout wrappers.

---

## 2. Typography & Voice

- **Display & Body (`h1`–`h3`, UI, prose)**: `DM Sans` (`400`–`700`), tight tracking (`-0.02em` to `-0.03em`) on headings, `line-height: 1.55` on body copy.
- **Technical Metadata / Counters / Chips**: `IBM Plex Mono` (`400`–`600`) for kickers, category counts, `Still` / `Animation` badges, tool chips, and lightbox indices (`1 / 23`).
- **Headline & Button Discipline**: Keep `h1` solid `--text` (no multi-color gradient text spans) and primary buttons solid `--brand` (`#0bc3f1`) with dark `#041019` text.

### Copy & Metadata Style
- **Artwork Titles**: 2–4 words, evocative yet grounded in the scene (`Glacial Peaks`, `Runic Portal`, `Midnight Studio Interior`).
- **Subtitles**: Concise technical or lighting context (`Moody Volumetric Lighting`, `Gravitational Lensing Black Hole`, `60 FPS Turntable Render`).
- **Tool Chips**: Name real pipeline tools (`Blender`, `After Effects` / `AE`, `Premiere Pro` / `Pr`).

---

## 3. Layout & Section Rhythm

1. **Navbar (`src/components/Navbar.jsx`)**
   - Fixed top bar that transitions to `rgba(6, 8, 14, 0.78)` (or frosted `#f8fafc` in light mode) with `backdrop-filter: blur(16px)` on scroll (`> 24px`).
   - Holds `Home`, `Gallery`, `Tools & Links`, and the `Sun`/`Moon` theme toggle; collapses into a header-connected dropdown panel with a full-screen blurred backdrop at `<= 768px`.
2. **Home View (`#/` — `src/components/Hero.jsx` & `src/App.jsx`)**
   - **Hero**: Asymmetric 2-column grid (`1.05fr 1fr`, stacking below `1024px`) with plain uppercase kicker (`Art Gallery`), direct `h1`, short bio, single solid primary CTA (`Browse All Renders`), inline metadata strip (`Works`, `Animations`, `Pipeline`), and the interactive `16 / 10` Spotlight Card pulling random works from `ARTWORKS` on load and every `6500ms` (with 4-second hover video previews on animations).
   - **Render Reel (`home-preview`)**: 1-row continuous infinite horizontal marquee (`marqueeScroll`) cycling all 23 shuffled works from `ARTWORKS` with soft edge masks and a `View All {count} Renders` CTA linking to `#/gallery`.
3. **All Renders Page (`#/gallery` — `src/App.jsx` & `src/components/ArtworkCard.jsx`)**
   - Dedicated view with search input, 3-way media toggle (`All`, `Videos`, `Stills`), category filter pills (`All Works`, `Interior Designs`, `Environmental Art`, `Space & Sci-Fi`, `Donuts!`, `Miscellaneous`) showing live counts, and full multi-column masonry (`columns: 3 320px`, `column-gap: 1.35rem`, `1` column at `<= 768px`) preserving each render's natural aspect ratio.
   - Cards show a shimmer skeleton while loading, `Video` / `Still` pill, expand icon on hover, a muted 4-second video preview on hover (`250ms` intent delay, returning smoothly to the thumbnail), and a clean footer with title and subtitle.
4. **Lightbox (`src/components/Lightbox.jsx`)**
   - Fullscreen theme-aware modal (`rgba(4, 6, 12, 0.94)` in dark mode, `rgba(248, 250, 252, 0.94)` in light mode + blur) with an image-adaptive Ambilight backdrop (`getThumbUrl(artwork.image, 80)` blurred behind a theme-matched vignette scrim + `--accent` glow) that locks background scroll via `wheel`, `touchmove`, and scroll-key interception without toggling `overflow: hidden` (zero scrollbar shift).
   - Supports `Escape`, `ArrowLeft`, `ArrowRight`, external raw-asset link, loading spinner, `<video controls autoPlay loop playsInline>` for animations, and full-res `<img>` for stills.
5. **Footer (`src/components/Footer.jsx`)**
   - Compact 3-column `.pipeline-strip` (`Blender`, `Adobe After Effects`, `Adobe Premiere Pro`) with real brand logos from `src/assets/logos/`, plus the Connect bar (`@chilldawnn_`, `@chilly6605`) shared across both views.

---

## 4. Motion & Responsive Discipline

- **Keyframes**: Keep to subtle `fadeIn`, `fadeOut`, `fadeUp`, `fadeZoom`, `marqueeScroll` (Home continuous reel, honors `prefers-reduced-motion`), `shimmer` (loading skeleton only), and `spin` (lightbox loader only).
- **Avoid**: Constant floating/bobbing cards, `animate-bounce` on buttons, or staggered multi-second entrance delays that block browsing.
- **Responsive Breakpoints**:
  - `<= 1024px`: Hero stacks vertically; `.pipeline-strip` switches to 1 column.
  - `<= 768px`: Container gutters narrow to `1.5rem` total, desktop nav swaps to drawer, `.masonry-grid` becomes `columns: 1`, search & media toggle stretch full-width, and lightbox prev/next arrows sit in a centered row above `.lightbox__meta` so they never overlap titles or narrow artwork frames.
