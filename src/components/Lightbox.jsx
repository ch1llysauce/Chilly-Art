import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import { getThumbUrl } from '../data/artworks';
import useScrollLock from '../hooks/useScrollLock';

const CLOSE_DURATION_MS = 200;

const Lightbox = ({ artworks, currentIndex, showCounter = true, onClose, onNavigate }) => {
  const [mediaReady, setMediaReady] = useState(false);
  const [ambientReady, setAmbientReady] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef(null);
  const isClosingRef = useRef(false);
  const hasHistoryEntryRef = useRef(false);
  const activeTokenRef = useRef(null);
  const artwork = currentIndex !== null ? artworks[currentIndex] : null;
  const isOpen = Boolean(artwork);

  useEffect(() => {
    setMediaReady(false);
    setAmbientReady(false);
  }, [artwork?.id]);

  useEffect(() => {
    if (currentIndex !== null) {
      isClosingRef.current = false;
      setIsClosing(false);
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    } else {
      hasHistoryEntryRef.current = false;
      activeTokenRef.current = null;
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    }
  }, [currentIndex]);

  useEffect(
    () => () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    },
    []
  );

  const requestClose = useCallback(() => {
    if (closeTimerRef.current) return;
    isClosingRef.current = true;
    setIsClosing(true);
    if (hasHistoryEntryRef.current) {
      hasHistoryEntryRef.current = false;
      activeTokenRef.current = null;
      window.history.back();
    }
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      onClose();
    }, CLOSE_DURATION_MS);
  }, [onClose]);

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return undefined;

    if (!hasHistoryEntryRef.current) {
      const token = Date.now();
      activeTokenRef.current = token;
      window.history.pushState(
        { ...(window.history.state || {}), __chillyLightbox: token },
        '',
        window.location.href
      );
      hasHistoryEntryRef.current = true;
    }

    const handlePopState = () => {
      if (window.history.state?.__chillyLightbox !== activeTokenRef.current) {
        hasHistoryEntryRef.current = false;
        activeTokenRef.current = null;
        requestClose();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isOpen, requestClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        requestClose();
        return;
      }
      if (e.key === 'ArrowRight' && !isClosingRef.current) {
        onNavigate(1);
        return;
      }
      if (e.key === 'ArrowLeft' && !isClosingRef.current) {
        onNavigate(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onNavigate, requestClose]);

  if (!artwork) return null;

  const hasMultiple = artworks.length > 1;
  const mediaUrl = artwork.type === 'video' ? artwork.video : artwork.image;

  return (
    <div
      className={`lightbox ${isClosing ? 'is-closing' : ''}`}
      style={{ '--accent': artwork.accent }}
      onClick={requestClose}
      role="dialog"
      aria-modal="true"
      aria-label={artwork.title}
    >
      <div className="lightbox__ambient" aria-hidden="true">
        <img
          key={`ambient-${artwork.id}`}
          src={getThumbUrl(artwork.image, 80)}
          alt=""
          className={`lightbox__ambient-img ${ambientReady ? 'is-ready' : ''}`}
          onLoad={() => setAmbientReady(true)}
          onError={(e) => {
            if (e.currentTarget.src !== artwork.image) {
              e.currentTarget.src = artwork.image;
            }
          }}
        />
        <div className="lightbox__ambient-scrim" />
      </div>
      <div className="lightbox__backdrop-glow" aria-hidden="true" />

      <div className="lightbox__topbar">
        <div className="lightbox__counter" onClick={(e) => e.stopPropagation()}>
          {showCounter && (
            <span>
              {currentIndex + 1} / {artworks.length}
            </span>
          )}
          <span className="lightbox__type-badge">
            {artwork.type === 'video' ? <Film size={13} /> : <ImageIcon size={13} />}
            {artwork.type === 'video' ? 'Animation' : 'Still Render'}
          </span>
        </div>

        <div className="lightbox__top-actions" onClick={(e) => e.stopPropagation()}>
          <a
            href={mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lightbox__icon-btn"
            title="Open original file in new tab"
            aria-label="Open original file in new tab"
          >
            <ExternalLink size={18} />
          </a>
          <button
            type="button"
            className="lightbox__icon-btn"
            onClick={requestClose}
            aria-label="Close viewer"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="lightbox__stage">
        {!mediaReady && (
          <div
            className="lightbox__loader"
            aria-label="Loading media"
            onClick={(e) => e.stopPropagation()}
          >
            <Loader2 size={28} className="spin" />
            <span>Loading {artwork.type === 'video' ? 'render video' : 'full-res render'}…</span>
          </div>
        )}

        {artwork.type === 'video' ? (
          <video
            key={artwork.id}
            src={artwork.video}
            poster={artwork.image}
            className={`lightbox__media ${mediaReady ? 'is-ready' : ''}`}
            controls
            autoPlay
            loop
            playsInline
            onClick={(e) => e.stopPropagation()}
            onLoadedData={() => setMediaReady(true)}
            onCanPlay={() => setMediaReady(true)}
          />
        ) : (
          <img
            key={artwork.id}
            src={artwork.image}
            alt={artwork.title}
            className={`lightbox__media ${mediaReady ? 'is-ready' : ''}`}
            onClick={(e) => e.stopPropagation()}
            onLoad={() => setMediaReady(true)}
          />
        )}
      </div>

      {hasMultiple && (
        <div className="lightbox__nav-group">
          <button
            type="button"
            className="lightbox__nav lightbox__nav--prev"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate(-1);
            }}
            aria-label="Previous artwork"
          >
            <ChevronLeft size={26} />
          </button>
          <button
            type="button"
            className="lightbox__nav lightbox__nav--next"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate(1);
            }}
            aria-label="Next artwork"
          >
            <ChevronRight size={26} />
          </button>
        </div>
      )}

      <div className="lightbox__meta">
        <div onClick={(e) => e.stopPropagation()}>
          <h2>{artwork.title}</h2>
          <p>{artwork.subtitle}</p>
        </div>
        <div className="lightbox__tools" onClick={(e) => e.stopPropagation()}>
          {artwork.tools.map((tool) => (
            <span key={tool} className="tool-chip tool-chip--lg">
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Lightbox;
