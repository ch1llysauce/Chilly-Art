# Anti-AI-Slop & Authentic 3D Craft Standards (`ANTI_AI.md`)

This guide keeps **Chilly.art** grounded, human-made, and visually disciplined—free from generic AI template tropes, fabricated copy, and synthetic filler.

---

## 1. Authentic Artwork & Pipeline Integrity

- **Real Renders Only**: Every entry in `src/data/artworks.js` must represent a real 3D still or animation created in `Blender` (with optional post-processing in `Adobe After Effects` or `Adobe Premiere Pro`) and hosted on the project's Cloudinary account (`duulzegye`).
- **No Synthetic Placeholders**: Never insert stock photos, AI-generated filler renders, or fake wireframe boxes when adding or testing gallery cards.
- **Accurate Tool Attribution**: Only tag `tools` actually used for that piece (`Blender`, `After Effects`, `Premiere Pro`).

---

## 2. Copy & Tone Rules (No Buzzword Soup)

- **Write like a 3D artist documenting real scenes**, not a generic SaaS landing page.
- **Banned AI Clichés**:
  - *"Elevate"*, *"Seamless"*, *"Cutting-edge"*, *"Next-gen"*, *"Revolutionize"*, *"Unleash"*, *"Harness"*, *"Delve"*, *"Tapestry"*, *"Synergy"*, *"Passionate visionary"*, *"Pushing the boundaries of digital art"*, *"Crafting immersive experiences"*.
- **No Fabricated Stats**:
  - Hero counters (`totalCount`, `videoCount`, category counts) must always be derived dynamically from `ARTWORKS` in `src/App.jsx`—never hardcoded fake numbers like `"100+ Renders"` or `"50+ Clients"`.
- **Punctuation & Emoji Discipline**:
  - Avoid emoji clusters in headings, category pills, cards, and UI labels. Use `lucide-react` icons sparingly where functional.
  - Avoid overusing em dashes (`—`) in new UI copy, subtitles, and bullet points; prefer commas, periods, or clean phrasing.

---

## 3. Visual & Layout Restraint

- **Let the Renders Speak**: Keep surfaces clean (`--surface`) with crisp `1px` borders (`--border`) across both Dark and Light modes, and keep card/spotlight image scrims dark-backed while Lightbox adapts cleanly to the active theme. Reserve `--accent` highlights for hover, spotlight, and lightbox states defined in [DESIGN.md](DESIGN.md).
- **No Template Overload**:
  - Do not stack repetitive 3-column "icon-in-a-circle + generic headline + 2-line fluff" sections.
  - Do not apply rainbow gradient borders or heavy `backdrop-blur` layers on every card.
  - Do not add decorative pulsing dots or bouncing badges to buttons or static cards.
- **Preserve Aspect Ratios**: Keep `.masonry-grid` (`columns`) and `height: auto` on card images so portrait, square, and widescreen renders display without awkward cropping.

---

## 4. Technical & Mobile Checks Before Shipping

- **Use Existing CSS Architecture**: Style new UI inside `src/styles/gallery.css` using the `:root` CSS variables rather than scattering inline styles (only `--accent` belongs inline).
- **Cloudinary Optimization**: Always wrap thumbnail/card image URLs with `getThumbUrl(artwork.image, width)` and keep the `onError` fallback to the raw `artwork.image`.
- **Keyboard & Accessibility**:
  - Interactive cards and spotlight tiles must support `role="button"`, `tabIndex={0}`, `Enter`/`Space` key activation, and descriptive `aria-label`s.
  - Lightbox must trap scroll cleanly and support `Escape`, `ArrowLeft`, and `ArrowRight`.
- **Mobile Viewport (`360px–430px`)**:
  - Zero horizontal overflow.
  - Search bar, media toggle, category pills, and lightbox controls must wrap or stack cleanly without clipping.
- **Build Check**: Run `npm run build` (`vite build`) after changes and confirm zero build errors.

---

## 5. Quick Reference: AI Slop vs. Gallery Standard

| AI Slop Signal | Why It Fails | Chilly.art Standard |
| :--- | :--- | :--- |
| *"Pushing boundaries with next-gen 3D visuals"* | Empty marketing fluff | *"Animated woodland scene with volumetric mist in Blender & After Effects"* |
| Hardcoded fake metrics (`10K+ Views`, `99% Satisfaction`) | Immediately reads as synthetic | Live counts computed directly from `ARTWORKS` (`src/App.jsx`) |
| Uniform neon pink/purple gradients on every button & card | Competes with the artwork colors | Quiet `#0d121d` surfaces + artwork-specific `--accent` on hover/focus |
| Cropping every render into identical `16:9` boxes | Destroys composition of vertical/tall renders | Natural aspect-ratio masonry cards (`height: auto`) |
| Broken modal arrows overlapping artwork on mobile | Unusable on 360px screens | Bottom-anchored nav controls (`<= 768px`) in `gallery.css` |
