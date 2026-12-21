import React, { useState, useEffect, useCallback } from 'react';
import { ArrowRight, Play, Maximize2 } from 'lucide-react';
import { getThumbUrl } from '../data/artworks';
import useHoverVideoPreview from '../hooks/useHoverVideoPreview';

const pickRandomArtwork = (pool, excludeId = null) => {
  const candidates = excludeId ? pool.filter((item) => item.id !== excludeId) : pool;
  const source = candidates.length > 0 ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)];
};

const Hero = ({ artworks, totalCount, videoCount, onOpenArtwork, onBrowseGallery }) => {
  const [current, setCurrent] = useState(() => pickRandomArtwork(artworks));
  const { isHovering, showPreview, previewPlaying, handlers, videoProps } = useHoverVideoPreview(
    current,
    180
  );

  const showNextRandom = useCallback(() => {
    setCurrent((prev) => pickRandomArtwork(artworks, prev?.id));
  }, [artworks]);

  useEffect(() => {
    if (artworks.length <= 1 || isHovering) return undefined;
    const timer = setInterval(showNextRandom, 6500);
    return () => clearInterval(timer);
  }, [artworks.length, current?.id, isHovering, showNextRandom]);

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
              <img
                key={`glow-${current.id}`}
                src={getThumbUrl(current.image, 80)}
                alt=""
                onError={(e) => {
                  if (e.currentTarget.src !== current.image) {
                    e.currentTarget.src = current.image;
                  }
                }}
              />
            </div>

            <div
              className="spotlight-card"
              style={{ '--accent': current.accent }}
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
                <img
                  key={current.id}
                  src={getThumbUrl(current.image, 1200)}
                  onError={(e) => {
                    e.currentTarget.src = current.image;
                  }}
                  alt={current.title}
                />

                {showPreview && current.video && (
                  <video
                    key={`preview-${current.id}`}
                    {...videoProps}
                    className={`spotlight-card__preview ${previewPlaying ? 'is-playing' : ''}`}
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

                <div className="spotlight-card__info">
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
