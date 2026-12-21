---
name: anti-ai-slop
description: >-
  Audits and enforces handcrafted UI, gallery visual restraint, and authentic 3D portfolio
  copy standards to prevent generic AI tropes ("AI slop"). Use when creating or editing
  components, gallery cards, hero/footer copy, or CSS in Chilly.art.
---

# Anti-AI-Slop Design & Copy Audit (`Chilly.art`)

Use this skill whenever adding or modifying user-facing UI, copy, artwork metadata, or styles in **Chilly.art** so the showcase stays sharp, authentic, and aligned with [DESIGN.md](../../../DESIGN.md), [ANTI_AI.md](../../../ANTI_AI.md), and [SKILLS.md](../../../SKILLS.md).

## When to Run This Skill
- Adding or redesigning components in `src/components/`.
- Updating Hero, Footer, or empty-state copy, or adding entries to `src/data/artworks.js`.
- Editing tokens, gradients, shadows, animations, or responsive rules in `src/styles/gallery.css`.
- Reviewing mobile fit (`360px`–`768px`), keyboard accessibility, or media loading behavior.

## Workflow Steps

### Step 1: Audit Copy & Metadata Credibility
1. Scan headings, subtitles, artwork descriptions, and tool blurbs for synthetic AI buzzwords (see the banned list in [./references/audit-checklist.md](./references/audit-checklist.md)).
2. Confirm every artwork entry in `src/data/artworks.js` points to real Cloudinary assets, names accurate tools (`Blender`, `After Effects`, `Premiere Pro`), and avoids fabricated claims.
3. Keep stats dynamic from `ARTWORKS` (`totalCount`, `videoCount`, `categoryCounts`), never hardcoded fake numbers.
4. Strip emoji spam and avoid adding unnecessary em dashes (`—`) in new UI copy.

### Step 2: Audit Visual Restraint & Gallery Craft
1. Confirm the dual-theme palette (dark default `--bg: #06080e` and `[data-theme='light']` `--bg: #f8fafc` with `--brand` `#0bc3f1` / `#0284c7`) and typography (`DM Sans` display/body, `IBM Plex Mono` metadata/chips) are respected, and verify both modes keep high contrast across cards, scrims, and `.lightbox`.
2. Check **glow & gradient restraint**: keep `h1` solid `--text` and primary buttons solid `--brand`, and keep `--accent` glows strictly on `.hero__ambient`, `.spotlight-card`, `.art-card:hover`, `.lightbox`, and `.pipeline-item:hover`.
3. Ensure masonry cards preserve natural artwork aspect ratios (`height: auto`) without destructive cropping.
4. Keep styling inside `src/styles/gallery.css` rather than introducing ad-hoc inline styles or unrequested CSS frameworks.

### Step 3: Verify Media, Accessibility & Mobile Polish
1. Confirm card and spotlight thumbnails use `getThumbUrl(...)` with `onError` fallback to `artwork.image`, while `Lightbox.jsx` loads full-resolution image or video with loading indicator.
2. Verify interactive cards and spotlight buttons support keyboard activation (`Enter` / `Space`) and clear `aria-label` attributes; verify `Lightbox.jsx` handles `Escape`, `ArrowLeft`, and `ArrowRight`.
3. Check mobile layout (`<= 768px` down to `360px`):
   - Single-column masonry without horizontal overflow.
   - Full-width search box and media toggle.
   - Bottom-positioned lightbox navigation buttons that do not obscure the artwork.

### Step 4: Validate & Build
1. Review every item in [./references/audit-checklist.md](./references/audit-checklist.md).
2. Run `npm run build` and confirm Vite completes cleanly with zero errors.
