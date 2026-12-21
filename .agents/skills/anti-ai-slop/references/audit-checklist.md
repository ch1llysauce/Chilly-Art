# Anti-AI-Slop Audit Checklist (`Chilly.art`)

Run through these checks before considering any UI, copy, or artwork update complete.

## 1. Copy & Tone Checks
- [ ] **Zero AI cliché words**: No *elevate, seamless, empower, cutting-edge, next-gen, revolutionize, unleash, harness, delve, tapestry, synergy, passionate visionary, pushing the boundaries, crafting immersive experiences*.
- [ ] **Grounded artwork notes**: Titles and subtitles in `src/data/artworks.js` describe real 3D lighting, simulation, or rendering work rather than generic filler.
- [ ] **Dynamic metrics only**: Gallery and hero counts derive from `ARTWORKS` in `src/App.jsx` (no invented view counts, client counts, or star ratings).
- [ ] **Restrained punctuation/emoji**: No emoji spam; avoid em dashes (`—`) in new UI labels, copy, and bullets.

## 2. Visual & Surface Checks
- [ ] **Dual-theme parity & token discipline**: Uses `:root` and `[data-theme='light']` variables in `src/styles/gallery.css` (`#06080e`/`#0d121d` dark, `#f8fafc`/`#ffffff` light) across the page and `.lightbox`, while keeping dark scrims over card/spotlight image overlays.
- [ ] **Controlled `--accent` glow**: Artwork RGB glows appear only on `.hero__ambient`, `.spotlight-card`, `.art-card:hover`, `.lightbox`, and `.pipeline-item:hover`.
- [ ] **Typography hierarchy**: `DM Sans` for display headings and body (`h1`–`h3`, descriptions), `IBM Plex Mono` for kickers, counters, media pills, and tool chips.
- [ ] **Motion restraint**: Only purposeful hover lifts, `fadeIn`/`fadeUp`/`fadeZoom` transitions, `shimmer` skeleton, and `spin` loader—no bouncing buttons or constant floating cards.

## 3. Media, Accessibility & Responsive Checks
- [ ] **Optimized Cloudinary delivery**: Card and spotlight thumbnails use `getThumbUrl` with raw `artwork.image` fallback; lightbox loads full-res image/video.
- [ ] **Natural aspect ratios**: Masonry cards render with `height: auto` so vertical and wide renders keep their framing.
- [ ] **Keyboard support**: `ArtworkCard` and Spotlight support `Enter`/`Space`; `Lightbox` supports `Escape`, `ArrowLeft`, `ArrowRight`, and body scroll lock.
- [ ] **Mobile (`360px–768px`) fit**: Zero horizontal overflow, stacked 1-column masonry, usable lightbox prev/next controls, and full-width filter controls.

## 4. Technical Cleanliness
- [ ] Styles live cleanly in `src/styles/gallery.css` without introducing Tailwind or redundant libraries.
- [ ] `npm run build` passes cleanly (`exit code 0`).
