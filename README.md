# Chilly.art

Personal 3D render gallery by **chillysauce**, featuring Blender stills, environments, interiors, space scenes, and animations with post-processing in Adobe After Effects and Adobe Premiere Pro.

## Features

- **Home View (`#/`)**: Hero spotlight rotating across artworks (`6500ms` interval) with 4-second hover video previews, paired with a continuous 1-row **Render Reel** marquee.
- **All Renders (`#/gallery`)**: Natural aspect-ratio masonry grid with real-time search, media filter (`All`, `Videos`, `Stills`), and category tabs (`All Works`, `Interior Designs`, `Environmental Art`, `Space & Sci-Fi`, `Donuts!`, `Miscellaneous`).
- **Theme-Aware Lightbox**: Full-resolution images and video playback, adaptive Ambilight backdrop, keyboard controls (`Escape`, `ArrowLeft`, `ArrowRight`), and per-render tool tags.
- **Light & Dark Themes**: Toggleable palette persisted via `localStorage`, built with `DM Sans` and `IBM Plex Mono`.

## Tech Stack

- React 18 & Vite 6
- `lucide-react` icons
- Custom CSS token system (`src/styles/gallery.css`)
- Cloudinary media optimization & 4-second video preview transforms (`src/data/artworks.js`)

## Getting Started

```bash
npm install
npm run dev
```

Build for production or preview locally:

```bash
npm run build
npm run preview
```

## Project Structure

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/logos/
│   ├── components/
│   │   ├── ArtworkCard.jsx
│   │   ├── Footer.jsx
│   │   ├── Hero.jsx
│   │   ├── Lightbox.jsx
│   │   ├── LogoMark.jsx
│   │   └── Navbar.jsx
│   ├── data/
│   │   └── artworks.js
│   ├── hooks/
│   │   ├── useHoverVideoPreview.js
│   │   └── useScrollLock.js
│   ├── styles/
│   │   └── gallery.css
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Links

- Instagram: [@chilldawnn_](https://www.instagram.com/chilldawnn_/)
- YouTube: [@chilly6605](https://www.youtube.com/@chilly6605)

## License

The source code in this repository is licensed under the [MIT License](LICENSE). All 3D renders, animations, and visual assets showcased in the gallery are copyright © 2026 chillysauce (All Rights Reserved).
