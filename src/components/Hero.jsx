import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Clock, Play, Maximize2 } from 'lucide-react';
import { getThumbUrl } from '../data/artworks';
import useHoverVideoPreview from '../hooks/useHoverVideoPreview';

const SPOTLIGHT_INTERVAL_MS = 6500;
const PRELOAD_DELAY_MS = 1200;
const TRANSITION_CLEANUP_MS = 700;

const pickRandomArtwork = (pool, excludeId = null) => {
  if (!pool || pool.length === 0) return null;
  const candidates = excludeId ? pool.filter((item) => item.id !== excludeId) : pool;
  const source = candidates.length > 0 ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)];
};

const preloadImage = (primaryUrl, fallbackUrl) =>
  new Promise((resolve) => {
    const loadUrl = (url, allowFallback) => {
      if (!url) {
        resolve({ url: fallbackUrl || '', isPortrait: false });
        return;
      }
      const img = new Image();
      const finish = (resolvedUrl) => {
        const result = {
          url: resolvedUrl,
          isPortrait: img.naturalHeight > img.naturalWidth,
        };
        if (typeof img.decode === 'function') {
          img
            .decode()
            .catch(() => {})
            .finally(() => resolve(result));
        } else {
          resolve(result);
        }
      };

      img.onload = () => finish(url);
      img.onerror = () => {
        if (allowFallback && fallbackUrl && fallbackUrl !== url) {
          loadUrl(fallbackUrl, false);
        } else {
          resolve({ url, isPortrait: false });
        }
      };
      img.src = url;
    };

    loadUrl(primaryUrl, true);
  });

const createInitialState = (artworks) => {
  const initial = pickRandomArtwork(artworks);
  return {
    current: initial,
    mainSrc: initial ? getThumbUrl(initial.image, 1200) : '',
    glowSrc: initial ? getThumbUrl(initial.image, 80) : '',
    isPortrait: false,
    previous: null,
    key: 0,
  };
};

const Hero = ({
  artworks,
  totalCount,
  videoCount,
  onOpenArtwork,
  onBrowseGallery,
  onOpenTimeline,
}) => {
  const [spotlight, setSpotlight] = useState(() => createInitialState(artworks));
  const [loadedKey, setLoadedKey] = useState(-1);
  const [loadedGlowKey, setLoadedGlowKey] = useState(-1);

  const mainImgRef = useRef(null);
  const glowImgRef = useRef(null);

  const current = spotlight.current;
  const isMediaReady = loadedKey === spotlight.key;
  const isGlowReady = loadedGlowKey === spotlight.key;

  const { isHovering, showPreview, previewPlaying, handlers, videoProps } = useHoverVideoPreview(
    current,
    180
  );

  const markMainLoaded = (imgEl, key) => {
    if (imgEl && imgEl.naturalWidth > 0) {
      const detectedPortrait = imgEl.naturalHeight > imgEl.naturalWidth;
      setSpotlight((prev) =>
        prev.key === key && prev.isPortrait !== detectedPortrait
          ? { ...prev, isPortrait: detectedPortrait }
          : prev
      );
    }
    setLoadedKey(key);
  };

  // Handle instant cache hits where onLoad may not fire after mount
  useEffect(() => {
    const mainImg = mainImgRef.current;
    if (mainImg && mainImg.complete && mainImg.naturalWidth > 0) {
      markMainLoaded(mainImg, spotlight.key);
    }
    const glowImg = glowImgRef.current;
    if (glowImg && glowImg.complete && glowImg.naturalWidth > 0) {
      setLoadedGlowKey(spotlight.key);
    }
  }, [spotlight.key]);

  // Clear previous crossfade layer after the new image finishes fading in
  useEffect(() => {
    if (!spotlight.previous || !isMediaReady) return undefined;
    const cleanupTimer = setTimeout(() => {
      setSpotlight((prev) => (prev.previous ? { ...prev, previous: null } : prev));
    }, TRANSITION_CLEANUP_MS);
    return () => clearTimeout(cleanupTimer);
  }, [spotlight.key, spotlight.previous, isMediaReady]);

  // Preload next artwork before switching so every transition fades in smoothly
  useEffect(() => {
    if (artworks.length <= 1 || isHovering || !current) return undefined;

    let cancelled = false;
    const next = pickRandomArtwork(artworks, current.id);
    if (!next) return undefined;

    let preloadPromise = null;
    const startPreload = () => {
      if (!preloadPromise) {
        preloadPromise = Promise.all([
          preloadImage(getThumbUrl(next.image, 1200), next.image),
          preloadImage(getThumbUrl(next.image, 80), next.image),
        ]);
      }
      return preloadPromise;
    };

    const preloadTimer = setTimeout(startPreload, PRELOAD_DELAY_MS);
    const switchTimer = setTimeout(() => {
      startPreload().then(([nextMain, nextGlow]) => {
        if (cancelled) return;
        setSpotlight((prev) => ({
          current: next,
          mainSrc: nextMain.url,
          glowSrc: nextGlow.url,
          isPortrait: nextMain.isPortrait,
          previous: prev.current
            ? {
                artwork: prev.current,
                mainSrc: prev.mainSrc,
                glowSrc: prev.glowSrc,
                isPortrait: prev.isPortrait,
              }
            : null,
          key: prev.key + 1,
        }));
      });
    }, SPOTLIGHT_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearTimeout(preloadTimer);
      clearTimeout(switchTimer);
    };
  }, [artworks, current, isHovering]);

  return (
    <section className="hero" id="top">
      <div className="container hero__grid">
        <div className="hero__copy">
          <span className="hero__kicker">Art Gallery</span>

          <h1 className="hero__heading">
            3D renders, environments, and animations.
          </h1>

          <p className="hero__subtitle">
            Personal renders by chillysauce, from early interior lighting tests and Blender
            donuts to volumetric landscapes and short animations.
          </p>

          <div className="hero__actions">
            <button type="button" className="btn btn--primary" onClick={onBrowseGallery}>
              Browse All Renders
              <ArrowRight size={16} />
            </button>
            <button type="button" className="btn btn--ghost" onClick={onOpenTimeline}>
              <Clock size={15} />
              View Timeline
            </button>
          </div>

          <dl className="hero__meta">
            <div className="hero__meta-item">
              <dt>Works</dt>
              <dd>{totalCount}</dd>
            </div>
            <div className="hero__meta-item">
              <dt>Animations</dt>
              <dd>{videoCount}</dd>
            </div>
            <div className="hero__meta-item">
              <dt>Pipeline</dt>
              <dd>Blender, After Effects, Premiere Pro</dd>
            </div>
          </dl>
        </div>

        {current && (
          <div className="hero__spotlight">
            <div className="spotlight-glow" aria-hidden="true">
              {spotlight.previous && (
                <img
                  key={`glow-prev-${spotlight.previous.artwork.id}`}
                  src={spotlight.previous.glowSrc}
                  alt=""
                  className="spotlight-glow__img spotlight-glow__img--prev"
                />
              )}
              <img
                ref={glowImgRef}
                key={`glow-${spotlight.key}-${current.id}`}
                src={spotlight.glowSrc}
                alt=""
                className={`spotlight-glow__img ${isGlowReady ? 'is-ready' : ''}`}
                onLoad={() => setLoadedGlowKey(spotlight.key)}
                onError={(e) => {
                  if (e.currentTarget.src !== current.image) {
                    e.currentTarget.src = current.image;
                  } else {
                    setLoadedGlowKey(spotlight.key);
                  }
                }}
              />
            </div>

            <div
              className="spotlight-card"
              style={{
                '--accent': current.accent,
                '--focal-point': current.focalPoint || '50% 50%',
              }}
              {...handlers}
              onClick={() => onOpenArtwork(current)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenArtwork(current);
                }
              }}
              aria-label={`View spotlight artwork: ${current.title}`}
            >
              <div className="spotlight-card__media">
                {spotlight.previous && (
                  <div
                    key={`prev-${spotlight.previous.artwork.id}`}
                    className={`spotlight-card__slide spotlight-card__slide--prev ${
                      spotlight.previous.isPortrait ? 'spotlight-card__slide--portrait' : ''
                    }`.trim()}
                    style={{
                      '--focal-point': spotlight.previous.artwork.focalPoint || '50% 50%',
                    }}
                    aria-hidden="true"
                  >
                    {spotlight.previous.isPortrait && (
                      <img
                        src={spotlight.previous.glowSrc}
                        alt=""
                        className="spotlight-card__backdrop"
                      />
                    )}
                    <img
                      src={spotlight.previous.mainSrc}
                      alt=""
                      className={`spotlight-card__img ${
                        spotlight.previous.isPortrait ? 'spotlight-card__img--contain' : ''
                      }`.trim()}
                    />
                  </div>
                )}

                <div
                  key={`current-${spotlight.key}-${current.id}`}
                  className={`spotlight-card__slide ${
                    spotlight.isPortrait ? 'spotlight-card__slide--portrait' : ''
                  } ${isMediaReady ? 'is-ready' : ''}`.trim()}
                >
                  {spotlight.isPortrait && (
                    <img
                      src={spotlight.glowSrc}
                      alt=""
                      aria-hidden="true"
                      className="spotlight-card__backdrop"
                      onError={(e) => {
                        if (e.currentTarget.src !== current.image) {
                          e.currentTarget.src = current.image;
                        }
                      }}
                    />
                  )}
                  <img
                    ref={mainImgRef}
                    src={spotlight.mainSrc}
                    className={`spotlight-card__img ${
                      spotlight.isPortrait ? 'spotlight-card__img--contain' : ''
                    }`.trim()}
                    onLoad={(e) => markMainLoaded(e.currentTarget, spotlight.key)}
                    onError={(e) => {
                      if (e.currentTarget.src !== current.image) {
                        e.currentTarget.src = current.image;
                      } else {
                        setLoadedKey(spotlight.key);
                      }
                    }}
                    alt={current.title}
                  />
                </div>

                {showPreview && current.video && (
                  <video
                    key={`preview-${current.id}`}
                    {...videoProps}
                    className={`spotlight-card__preview ${
                      spotlight.isPortrait ? 'spotlight-card__preview--contain' : ''
                    } ${previewPlaying ? 'is-playing' : ''}`.trim()}
                  />
                )}

                <div className="spotlight-card__scrim" />

                <span
                  className={`spotlight-card__badge ${
                    current.type === 'video' ? 'spotlight-card__badge--video' : ''
                  }`.trim()}
                >
                  {current.type === 'video' ? (
                    <>
                      <Play size={11} fill="currentColor" />
                      Video
                    </>
                  ) : (
                    <>
                      <Maximize2 size={11} />
                      Still
                    </>
                  )}
                </span>

                <div key={`info-${spotlight.key}`} className="spotlight-card__info">
                  <span className="spotlight-card__cat">{current.category}</span>
                  <h3>{current.title}</h3>
                  <p>{current.subtitle}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Hero;
