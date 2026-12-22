import rawArtworks from './artworks.json' with { type: 'json' };

const CLOUD_NAME = 'duulzegye';
const IMG_BASE = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload`;
const VID_BASE = `https://res.cloudinary.com/${CLOUD_NAME}/video/upload`;

const resolveAssetUrl = (pathOrUrl, base) => {
  if (!pathOrUrl) return undefined;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${base}/${pathOrUrl.replace(/^\/+/, '')}`;
};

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

export const ARTWORKS = rawArtworks.map((item) => ({
  ...item,
  image: resolveAssetUrl(item.image, IMG_BASE),
  ...(item.video ? { video: resolveAssetUrl(item.video, VID_BASE) } : {}),
}));

// ── Timeline Date Parsing & Sorting ──────────────────────────
const MONTH_INDEX = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const formatFullDate = (artwork) => {
  if (!artwork) return null;
  const rawDate = typeof artwork.date === 'string' ? artwork.date.trim() : '';
  const rawLabel = typeof artwork.dateLabel === 'string' ? artwork.dateLabel.trim() : '';

  if (rawDate) {
    const isoFull = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(rawDate);
    if (isoFull) {
      const y = Number(isoFull[1]);
      const m = Math.max(0, Math.min(11, Number(isoFull[2]) - 1));
      const d = Math.max(1, Math.min(31, Number(isoFull[3])));
      return `${FULL_MONTHS[m]} ${d}, ${y}`;
    }
    const isoMonth = /^(\d{4})-(\d{1,2})$/.exec(rawDate);
    if (isoMonth) {
      const y = Number(isoMonth[1]);
      const m = Math.max(0, Math.min(11, Number(isoMonth[2]) - 1));
      return `${FULL_MONTHS[m]} ${y}`;
    }
    return rawDate;
  }

  if (rawLabel) return rawLabel;
  if (typeof artwork.year === 'number') return String(artwork.year);
  return null;
};

export const parseTimelineMeta = (artwork) => {
  const normalizedDate =
    typeof artwork.date === 'string' ? artwork.date.trim() : artwork.date;
  const normalizedLabel =
    typeof artwork.dateLabel === 'string' ? artwork.dateLabel.trim() : artwork.dateLabel;
  const rawInput = normalizedDate || normalizedLabel || null;
  let year = typeof artwork.year === 'number' ? artwork.year : null;
  let timestamp = null;
  let displayDate = normalizedLabel || null;

  if (rawInput != null) {
    const str = String(rawInput).trim();

    const isoFull = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(str);
    const isoMonth = /^(\d{4})-(\d{1,2})$/.exec(str);
    const yearOnly = /^(\d{4})$/.exec(str);

    if (isoFull) {
      const y = Number(isoFull[1]);
      const m = Math.max(0, Math.min(11, Number(isoFull[2]) - 1));
      const d = Math.max(1, Math.min(31, Number(isoFull[3])));
      year = year ?? y;
      timestamp = Date.UTC(y, m, d);
      if (!displayDate) displayDate = `${SHORT_MONTHS[m]} ${d}, ${y}`;
    } else if (isoMonth) {
      const y = Number(isoMonth[1]);
      const m = Math.max(0, Math.min(11, Number(isoMonth[2]) - 1));
      year = year ?? y;
      timestamp = Date.UTC(y, m, 1);
      if (!displayDate) displayDate = `${SHORT_MONTHS[m]} ${y}`;
    } else if (yearOnly) {
      const y = Number(yearOnly[1]);
      year = year ?? y;
      timestamp = Date.UTC(y, 0, 1);
    } else {
      const yearMatch = /\b(\d{4})\b/.exec(str);
      if (yearMatch) {
        const y = Number(yearMatch[1]);
        year = year ?? y;

        const lower = str.toLowerCase();
        const monthToken = Object.keys(MONTH_INDEX).find((name) =>
          new RegExp(`\\b${name}\\b`).test(lower)
        );

        let m = 0;
        let d = 1;

        if (monthToken) {
          m = MONTH_INDEX[monthToken];
          const withoutYear = str.replace(yearMatch[0], '');
          const dayMatch = /\b([1-2]?\d|3[01])\b/.exec(withoutYear);
          if (dayMatch) d = Number(dayMatch[1]);
        } else if (/\bearly\b/.test(lower)) {
          m = 1;
        } else if (/\bmid\b/.test(lower)) {
          m = 5;
        } else if (/\blate\b/.test(lower)) {
          m = 10;
        }

        timestamp = Date.UTC(y, m, d);
        if (!displayDate) displayDate = str;
      } else {
        const parsed = Date.parse(str);
        if (!Number.isNaN(parsed)) {
          timestamp = parsed;
          year = year ?? new Date(parsed).getUTCFullYear();
          if (!displayDate) displayDate = str;
        }
      }
    }
  }

  if (timestamp == null && year != null) {
    timestamp = Date.UTC(year, 0, 1);
  }

  return {
    year,
    timestamp: timestamp ?? Number.MAX_SAFE_INTEGER,
    displayDate,
  };
};

export const getChronologicalArtworks = (artworks, order = 'oldest') => {
  const withMeta = artworks.map((item, idx) => {
    const meta = parseTimelineMeta(item);
    return {
      item,
      originalIndex: idx,
      timestamp: meta.timestamp,
      tieOrder:
        typeof item.timelineOrder === 'number' ? item.timelineOrder : Number.MAX_SAFE_INTEGER,
      year: meta.year,
      displayDate: meta.displayDate,
    };
  });

  withMeta.sort(
    (a, b) =>
      a.timestamp - b.timestamp ||
      a.tieOrder - b.tieOrder ||
      a.originalIndex - b.originalIndex
  );

  const chronological = withMeta.map((entry, idx) => ({
    ...entry.item,
    timelineSeq: idx + 1,
    timelineYear: entry.year,
    timelineDate: entry.displayDate,
  }));

  return order === 'newest' ? [...chronological].reverse() : chronological;
};

export const groupArtworksByYear = (orderedList) => {
  const hasYears = orderedList.some((item) => item.timelineYear != null);
  if (!hasYears) {
    return [{ year: null, items: orderedList }];
  }

  const groups = [];
  for (const item of orderedList) {
    const label = item.timelineYear != null ? String(item.timelineYear) : 'Other';
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.year === label) {
      lastGroup.items.push(item);
    } else {
      groups.push({ year: label, items: [item] });
    }
  }
  return groups;
};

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
