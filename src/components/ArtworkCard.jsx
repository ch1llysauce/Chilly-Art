import React, { useState } from 'react';
import { Play, Expand } from 'lucide-react';
import { getThumbUrl } from '../data/artworks';
import useHoverVideoPreview from '../hooks/useHoverVideoPreview';

const ArtworkCard = ({ artwork, onSelect, className = '', isDuplicate = false }) => {
  const [loaded, setLoaded] = useState(false);
  const [imgSrc, setImgSrc] = useState(() => getThumbUrl(artwork.image, 900));
  const isMarquee = className.includes('marquee-card');

  const { showPreview, previewPlaying, handlers, videoProps } = useHoverVideoPreview(
    artwork,
    isMarquee ? 80 : 180
  );

  return (
    <article
      className={`art-card ${loaded ? 'is-loaded' : 'is-loading'} ${className}`.trim()}
      style={{ '--accent': artwork.accent }}
      {...handlers}
      onClick={() => onSelect(artwork)}
      role="button"
      tabIndex={isDuplicate ? -1 : 0}
      aria-hidden={isDuplicate || undefined}
      onKeyDown={(e) => {
        if (isDuplicate) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(artwork);
        }
      }}
      aria-label={
        isDuplicate
          ? undefined
          : `Open ${artwork.title} (${artwork.type === 'video' ? 'video render' : 'image render'})`
      }
    >
      <div className="art-card__media">
        {!loaded && <div className="art-card__skeleton" aria-hidden="true" />}

        <img
          src={imgSrc}
          alt={artwork.title}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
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
            className={`art-card__preview ${previewPlaying ? 'is-playing' : ''}`}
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
              {artwork.type === 'video' ? <Play size={15} fill="currentColor" /> : <Expand size={15} />}
            </span>
          </div>
        </div>
      </div>

      <div className="art-card__footer">
        <div className="art-card__meta">
          <h3 className="art-card__title">{artwork.title}</h3>
          <span className="art-card__sub">{artwork.subtitle}</span>
        </div>
      </div>
    </article>
  );
};

export default ArtworkCard;
