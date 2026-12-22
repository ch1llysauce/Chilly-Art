import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Play, Expand } from 'lucide-react';
import {
  getThumbUrl,
  getChronologicalArtworks,
  groupArtworksByYear,
} from '../data/artworks';
import useHoverVideoPreview from '../hooks/useHoverVideoPreview';

const TimelineCard = ({ artwork, side, onSelect }) => {
  const [loaded, setLoaded] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [imgSrc, setImgSrc] = useState(() => getThumbUrl(artwork.image, 900));
  const imgRef = useRef(null);

  const { showPreview, previewPlaying, handlers, videoProps } = useHoverVideoPreview(artwork, 160);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsPortrait(img.naturalHeight > img.naturalWidth);
      setLoaded(true);
    }
  }, []);

  const seqLabel = `#${String(artwork.timelineSeq).padStart(2, '0')}`;

  return (
    <div className={`timeline-item timeline-item--${side}`}>
      <span
        className="timeline-item__dot"
        style={{ '--accent': artwork.accent }}
        aria-hidden="true"
      />

      <article
        className={`timeline-card ${loaded ? 'is-loaded' : 'is-loading'} ${
          isPortrait ? 'timeline-card--portrait' : ''
        }`.trim()}
        style={{
          '--accent': artwork.accent,
          ...(artwork.focalPoint ? { '--focal-point': artwork.focalPoint } : {}),
        }}
        {...handlers}
        onClick={() => onSelect(artwork)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(artwork);
          }
        }}
        aria-label={`Open ${artwork.title} (${artwork.type === 'video' ? 'video render' : 'image render'})`}
      >
        <div className="timeline-card__media">
          {!loaded && <div className="art-card__skeleton" aria-hidden="true" />}

          {isPortrait && (
            <img
              src={getThumbUrl(artwork.image, 80)}
              alt=""
              aria-hidden="true"
              className="timeline-card__backdrop"
              onError={(e) => {
                if (e.currentTarget.src !== artwork.image) {
                  e.currentTarget.src = artwork.image;
                }
              }}
            />
          )}

          <img
            ref={imgRef}
            src={imgSrc}
            alt={artwork.title}
            className="timeline-card__img"
            loading="lazy"
            decoding="async"
            onLoad={(e) => {
              if (e.currentTarget.naturalWidth > 0) {
                setIsPortrait(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth);
              }
              setLoaded(true);
            }}
            onError={() => {
              if (imgSrc !== artwork.image) {
                setImgSrc(artwork.image);
              } else {
                setLoaded(true);
              }
            }}
          />

          {showPreview && artwork.video && (
            <video
              {...videoProps}
              className={`timeline-card__preview ${previewPlaying ? 'is-playing' : ''}`}
            />
          )}

          <div className="art-card__overlay">
            <div className="art-card__top-row">
              {artwork.type === 'video' ? (
                <span className="media-pill media-pill--video">
                  <Play size={11} fill="currentColor" />
                  Video
                </span>
              ) : (
                <span className="media-pill">Still</span>
              )}

              <span className="art-card__expand" aria-hidden="true">
                {artwork.type === 'video' ? (
                  <Play size={15} fill="currentColor" />
                ) : (
                  <Expand size={15} />
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="timeline-card__body">
          <div className="timeline-card__meta-row">
            <span className="timeline-card__seq">{seqLabel}</span>
            {artwork.timelineDate && (
              <>
                <span className="timeline-card__sep" aria-hidden="true">
                  ·
                </span>
                <span className="timeline-card__date">{artwork.timelineDate}</span>
              </>
            )}
            <span className="timeline-card__cat">{artwork.category}</span>
          </div>

          <h3 className="timeline-card__title">{artwork.title}</h3>
          <p className="timeline-card__sub">{artwork.subtitle}</p>

          {artwork.note && <p className="timeline-card__note">{artwork.note}</p>}

          <div className="timeline-card__tools">
            {artwork.tools.map((tool) => (
              <span key={tool} className="tool-chip">
                {tool}
              </span>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
};

const Timeline = ({ artworks, onOpenArtwork }) => {
  const [order, setOrder] = useState('oldest');
  const [selectedYear, setSelectedYear] = useState('all');
  const [showJumpDock, setShowJumpDock] = useState(false);
  const [activeJumpYear, setActiveJumpYear] = useState(null);
  const trackRef = useRef(null);

  const chronologicalList = useMemo(
    () => getChronologicalArtworks(artworks, 'oldest'),
    [artworks]
  );

  const yearTabs = useMemo(() => {
    const counts = new Map();
    for (const item of chronologicalList) {
      if (item.timelineYear == null) continue;
      const key = String(item.timelineYear);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    if (counts.size === 0) return [];
    return [
      { id: 'all', label: 'All Years', count: chronologicalList.length },
      ...Array.from(counts.entries()).map(([year, count]) => ({
        id: year,
        label: year,
        count,
      })),
    ];
  }, [chronologicalList]);

  const orderedList = useMemo(
    () => (order === 'newest' ? [...chronologicalList].reverse() : chronologicalList),
    [chronologicalList, order]
  );

  const visibleList = useMemo(() => {
    if (selectedYear === 'all') return orderedList;
    return orderedList.filter((item) => String(item.timelineYear) === selectedYear);
  }, [orderedList, selectedYear]);

  const groupedByYear = useMemo(() => groupArtworksByYear(visibleList), [visibleList]);

  const jumpYears = useMemo(() => {
    if (selectedYear !== 'all') return [];
    return groupedByYear
      .map((g) => g.year)
      .filter((y) => Boolean(y) && y !== 'Other');
  }, [groupedByYear, selectedYear]);

  useEffect(() => {
    if (selectedYear !== 'all' || jumpYears.length <= 1) {
      setShowJumpDock(false);
      setActiveJumpYear(null);
      return undefined;
    }

    const updateDock = () => {
      const trackEl = trackRef.current;
      const trackRect = trackEl ? trackEl.getBoundingClientRect() : null;
      const headerPassed = window.scrollY > 320;
      const stillInTimeline = trackRect ? trackRect.bottom > 180 : true;
      setShowJumpDock(headerPassed && stillInTimeline);

      const triggerY = window.innerHeight * 0.38;
      let current = jumpYears[0];
      for (const year of jumpYears) {
        const el = document.getElementById(`timeline-year-${year}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          current = year;
        }
      }
      setActiveJumpYear(current);
    };

    updateDock();
    window.addEventListener('scroll', updateDock, { passive: true });
    window.addEventListener('resize', updateDock, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateDock);
      window.removeEventListener('resize', updateDock);
    };
  }, [selectedYear, jumpYears]);

  const handleSelect = (artwork) => {
    onOpenArtwork(visibleList, artwork);
  };

  const jumpToYear = (e, year) => {
    if (e.detail > 0) e.currentTarget.blur();
    const el = document.getElementById(`timeline-year-${year}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  let runningIndex = 0;

  return (
    <section className="timeline-section" id="timeline">
      <div className="container">
        <div className="timeline-header">
          <div className="section-heading section-heading--left">
            <span className="hero__kicker">Render Log</span>
            <h2>Render Timeline</h2>
            <p>
              From the first Blender room render to volumetric environments and 60 FPS animations.
            </p>
          </div>

          <div className="media-toggle" role="group" aria-label="Sort timeline order">
            <button
              type="button"
              className={order === 'oldest' ? 'is-active' : ''}
              onClick={() => setOrder('oldest')}
            >
              <ArrowUpNarrowWide size={14} />
              Oldest First
            </button>
            <button
              type="button"
              className={order === 'newest' ? 'is-active' : ''}
              onClick={() => setOrder('newest')}
            >
              <ArrowDownWideNarrow size={14} />
              Newest First
            </button>
          </div>
        </div>

        {yearTabs.length > 0 && (
          <div className="timeline-years" role="tablist" aria-label="Filter timeline by year">
            {yearTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selectedYear === tab.id}
                className={`cat-pill ${selectedYear === tab.id ? 'is-active' : ''}`}
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                  setSelectedYear(tab.id);
                }}
              >
                <span>{tab.label}</span>
                <span className="cat-pill__count">{tab.count}</span>
              </button>
            ))}
          </div>
        )}

        <div className="timeline-track" ref={trackRef} key={`${selectedYear}-${order}`}>
          {groupedByYear.map((group) => (
            <div
              key={group.year || 'all'}
              id={group.year ? `timeline-year-${group.year}` : undefined}
              className="timeline-group"
            >
              {group.year && (
                <div className="timeline-year-marker">
                  <span>{group.year}</span>
                </div>
              )}

              <div className="timeline-list">
                {group.items.map((artwork) => {
                  const side = runningIndex % 2 === 0 ? 'left' : 'right';
                  runningIndex += 1;
                  return (
                    <TimelineCard
                      key={artwork.id}
                      artwork={artwork}
                      side={side}
                      onSelect={handleSelect}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {jumpYears.length > 1 && (
        <nav
          className={`timeline-jump-dock ${showJumpDock ? 'is-visible' : ''}`}
          aria-label="Jump to year"
        >
          {jumpYears.map((year) => (
            <button
              key={year}
              type="button"
              className={activeJumpYear === year ? 'is-active' : ''}
              aria-current={activeJumpYear === year ? 'location' : undefined}
              onClick={(e) => jumpToYear(e, year)}
            >
              {year}
            </button>
          ))}
        </nav>
      )}
    </section>
  );
};

export default Timeline;
