const CLOUD_NAME = 'duulzegye';
const IMG_BASE = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload`;
const VID_BASE = `https://res.cloudinary.com/${CLOUD_NAME}/video/upload`;

export const getThumbUrl = (url, width = 1000) => {
  if (!url || !url.includes('/image/upload/')) return url;
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width}/`);
};

export const getVideoPreviewUrl = (url, width = 640, duration = 4) => {
  if (!url || !url.includes('/video/upload/')) return url;
  return url.replace(
    '/video/upload/',
    `/video/upload/so_0,du_${duration},w_${width},q_auto,f_auto,ac_none/`
  );
};

export const CATEGORIES = [
  { id: 'all', label: 'All Works' },
  { id: 'interior', label: 'Interior Designs' },
  { id: 'environment', label: 'Environmental Art' },
  { id: 'space', label: 'Space & Sci-Fi' },
  { id: 'donuts', label: 'Donuts!' },
  { id: 'miscellaneous', label: 'Miscellaneous' },
];

export const ARTWORKS = [
  // ── Interior Designs ──────────────────────────────────────────
  {
    id: 'interior-1',
    title: 'Day One: Blue Room',
    subtitle: 'First-Ever 3D Render',
    category: 'interior',
    type: 'image',
    image: `${IMG_BASE}/blenderrender_hvc5ca.png`,
    accent: '7, 117, 243',
    tools: ['Blender'],
  },
  {
    id: 'interior-2',
    title: 'Teal Living Room',
    subtitle: 'Architectural Lighting Study',
    category: 'interior',
    type: 'image',
    image: `${IMG_BASE}/v1746366881/interior2_whmv57.jpg`,
    accent: '23, 170, 133',
    tools: ['Blender', 'After Effects'],
  },
  {
    id: 'interior-3',
    title: 'Warm Bedroom Suite',
    subtitle: 'Recessed & Slat Accent Lighting',
    category: 'interior',
    type: 'image',
    image: `${IMG_BASE}/v1746366901/interior2_mowft5.jpg`,
    accent: '245, 245, 220',
    tools: ['Blender', 'After Effects'],
  },
  {
    id: 'interior-4',
    title: 'Modern Restroom Concept',
    subtitle: 'Ceramic & Reflection Study',
    category: 'interior',
    type: 'image',
    image: `${IMG_BASE}/v1746367006/official_render_dujuh4.png`,
    accent: '48, 140, 245',
    tools: ['Blender', 'After Effects'],
  },
  {
    id: 'interior-5',
    title: 'Violet Gaming Bedroom',
    subtitle: 'LED Cove Light & Aurora Window',
    category: 'interior',
    type: 'image',
    image: `${IMG_BASE}/v1746367071/official_render_htfx64.png`,
    accent: '62, 86, 223',
    tools: ['Blender', 'After Effects'],
  },
  {
    id: 'interior-6',
    title: 'Neon Car Showroom',
    subtitle: 'Three-Car Turntable Showcase',
    category: 'interior',
    type: 'video',
    image: `${IMG_BASE}/v1746367279/comparison_knqpjt.png`,
    video: `${VID_BASE}/v1746367288/video_md4wjx.mp4`,
    accent: '109, 34, 230',
    tools: ['Blender', 'Premiere Pro', 'After Effects'],
  },

  // ── Environmental Art ─────────────────────────────────────────
  {
    id: 'environment-1',
    title: 'Glacial Peaks',
    subtitle: 'Iceberg & Mountain Flyover',
    category: 'environment',
    type: 'video',
    image: `${IMG_BASE}/v1746368622/0270-min_eibngs.png`,
    video: `${VID_BASE}/v1746366905/final_iceberg_w_mountain_1080_60_fplzyd.mp4`,
    accent: '107, 208, 255',
    tools: ['Blender', 'After Effects'],
  },
  {
    id: 'environment-2',
    title: 'Aurora Over the Cabin',
    subtitle: 'A-Frame Cabin & Frozen Lake',
    category: 'environment',
    type: 'image',
    image: `${IMG_BASE}/v1746366985/final_aurora_ewkfg4.png`,
    accent: '47, 235, 10',
    tools: ['Blender'],
  },
  {
    id: 'environment-3',
    title: 'Runic Portal',
    subtitle: 'Fantasy Monolith & Volumetric Fog',
    category: 'environment',
    type: 'image',
    image: `${IMG_BASE}/v1746367016/official_portal_render_nuvvdy.png`,
    accent: '130, 44, 243',
    tools: ['Blender', 'After Effects'],
  },
  {
    id: 'environment-4',
    title: 'Mist in the Forest',
    subtitle: 'Animated Woodland Scene',
    category: 'environment',
    type: 'video',
    image: `${IMG_BASE}/v1746367057/0420_phy3y1.png`,
    video: `${VID_BASE}/v1746367066/official_forest_render_btxv9l.mp4`,
    accent: '85, 250, 209',
    tools: ['Blender', 'After Effects'],
  },
  {
    id: 'environment-5',
    title: 'Stormy Sea Beacon',
    subtitle: 'Dark Ocean Waves & Lighthouse',
    category: 'environment',
    type: 'video',
    image: `${IMG_BASE}/v1746367095/0807_jtsuct.png`,
    video: `${VID_BASE}/v1746367167/official_render_xfsjap.mp4`,
    accent: '18, 125, 185',
    tools: ['Blender', 'Premiere Pro'],
  },
  {
    id: 'environment-6',
    title: 'Golden Paradise',
    subtitle: 'Sunlit Landscape Concept',
    category: 'environment',
    type: 'image',
    image: `${IMG_BASE}/v1797868224/landscape_rfrvz5.png`,
    accent: '219, 217, 60',
    tools: ['Blender'],
  },
  {
    id: 'environment-7',
    title: 'Blue Horizon & Moon',
    subtitle: 'Glass Sea Reflections & Flyby',
    category: 'environment',
    type: 'video',
    image: `${IMG_BASE}/v1746367219/untitled_kwgzpg.png`,
    video: `${VID_BASE}/v1746367223/iceberg_official_render_imfomi.mp4`,
    accent: '48, 172, 255',
    tools: ['Blender', 'Premiere Pro'],
  },

  // ── Donuts! ───────────────────────────────────────────────────
  {
    id: 'donut-1',
    title: 'Classic Blender Donut',
    subtitle: '60 FPS Turntable Render',
    category: 'donuts',
    type: 'video',
    image: `${IMG_BASE}/v1746366367/donut_mbbrvi.png`,
    video: `${VID_BASE}/v1746366733/0001_60_fps_jvjyj3.mp4`,
    accent: '19, 106, 141',
    tools: ['Blender'],
  },
  {
    id: 'donut-2',
    title: 'Donut 2023 Edition',
    subtitle: 'Procedural Icing & Sprinkles',
    category: 'donuts',
    type: 'video',
    image: `${IMG_BASE}/v1746367227/0160_nq1io8.png`,
    video: `${VID_BASE}/v1746367271/donut_2023_g5kaq9.mp4`,
    accent: '168, 104, 62',
    tools: ['Blender'],
  },
  {
    id: 'donut-3',
    title: 'Mint Glaze Donut',
    subtitle: 'Floating Sprinkle Loop (2022)',
    category: 'donuts',
    type: 'video',
    image: `${IMG_BASE}/v1746367009/finaldonut_hrqxst.png`,
    video: `${VID_BASE}/v1746367012/final_render_xiaaxj.mp4`,
    accent: '9, 238, 226',
    tools: ['Blender'],
  },

  // ── Space & Sci-Fi ────────────────────────────────────────────
  {
    id: 'space-1',
    title: 'Distant Exoplanet',
    subtitle: 'Atmospheric Planetary Render',
    category: 'space',
    type: 'image',
    image: `${IMG_BASE}/v1746366973/1_00000_styfg5.png`,
    accent: '235, 189, 38',
    tools: ['Blender'],
  },
  {
    id: 'space-2',
    title: 'Planet Earth',
    subtitle: 'Orbital Cloud & Atmosphere Pass',
    category: 'space',
    type: 'video',
    image: `${IMG_BASE}/v1746366990/1800_ltmm35.png`,
    video: `${VID_BASE}/v1746367000/planet_earth_orig_hhip6c.mp4`,
    accent: '2, 113, 240',
    tools: ['Blender', 'After Effects'],
  },
  {
    id: 'space-3',
    title: 'Event Horizon',
    subtitle: 'Gravitational Lensing Black Hole',
    category: 'space',
    type: 'video',
    image: `${IMG_BASE}/v1746367184/0051_wig8tz.png`,
    video: `${VID_BASE}/v1746367187/black_hole_sarejs.mp4`,
    accent: '0, 110, 255',
    tools: ['Blender', 'After Effects'],
  },
  {
    id: 'space-4',
    title: 'Sci-Fi Warp Tunnel',
    subtitle: 'Looping Corridor Animation',
    category: 'space',
    type: 'video',
    image: `${IMG_BASE}/v1746367190/1250_fpycj7.png`,
    video: `${VID_BASE}/v1746367195/sci-fi_tube_ehfwbl.mp4`,
    accent: '255, 160, 160',
    tools: ['Blender', 'After Effects'],
  },
  {
    id: 'space-5',
    title: 'Crescent Saturn',
    subtitle: 'Ringed Planet & Distant Star',
    category: 'space',
    type: 'image',
    image: `${IMG_BASE}/v1797865812/officialdarker_kbihpi.png`,
    accent: '186, 152, 96',
    tools: ['Blender', 'After Effects'],
  },

  // ── Miscellaneous ─────────────────────────────────────────────
  {
    id: 'misc-1',
    title: 'Magenta Energy Shrine',
    subtitle: 'Wireframe Pillars & Reflective Pool',
    category: 'miscellaneous',
    type: 'image',
    image: `${IMG_BASE}/v1746367081/official_render_inzydp.png`,
    accent: '153, 2, 240',
    tools: ['Blender'],
  },
  {
    id: 'misc-2',
    title: 'Kinetic Projectile',
    subtitle: 'High-Speed Motion & FX Render',
    category: 'miscellaneous',
    type: 'video',
    image: `${IMG_BASE}/v1746367276/0001_nmfeph.png`,
    video: `${VID_BASE}/v1746367254/OFFICIAL_RENDER_revgcz.mp4`,
    accent: '132, 160, 38',
    tools: ['Blender', 'After Effects', 'Premiere Pro'],
  },
  {
    id: 'misc-3',
    title: 'Minimalist Phone Concept',
    subtitle: 'Corner Studio & Lockscreen UI',
    category: 'miscellaneous',
    type: 'image',
    image: `${IMG_BASE}/v1746367320/lockscreen_spn5ti.png`,
    accent: '172, 172, 172',
    tools: ['Blender'],
  },
  
];

export const SOFTWARE_TOOLS = [
  {
    id: 'blender',
    name: 'Blender',
    role: 'Modeling, Shading & Rendering',
    description:
      'Core 3D pipeline for modeling, procedural materials, fluid and smoke sims, lighting, and rendering.',
    url: 'https://www.blender.org/',
    accent: '234, 118, 0',
  },
  {
    id: 'after-effects',
    name: 'Adobe After Effects',
    role: 'Compositing & Motion',
    description:
      'Post-render compositing, glow passes, atmospheric depth, and motion overlays for animated shots.',
    url: 'https://www.adobe.com/products/aftereffects.html',
    accent: '153, 153, 255',
  },
  {
    id: 'premiere-pro',
    name: 'Adobe Premiere Pro',
    role: 'Sequencing & Export',
    description:
      'Timeline assembly, color adjustments, pacing, and final mastering for 60 FPS video renders.',
    url: 'https://www.adobe.com/products/premiere.html',
    accent: '153, 153, 255',
  },
];

export const SOCIAL_LINKS = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@chilldawnn_',
    url: 'https://www.instagram.com/chilldawnn_/',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@chilly6605',
    url: 'https://www.youtube.com/@chilly6605',
  },
];
