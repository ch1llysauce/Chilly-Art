import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  Loader2,
} from 'lucide-react';
import { getThumbUrl, formatFullDate } from '../data/artworks';
import useScrollLock from '../hooks/useScrollLock';

const CLOSE_DURATION_MS = 200;
const SWITCH_DURATION_MS = 130;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

const Lightbox = ({ artworks, currentIndex, showCounter = true, onClose, onNavigate }) => {
  const [readyId, setReadyId] = useState(null);
  const [ambientReadyId, setAmbientReadyId] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const closeTimerRef = useRef(null);
  const switchTimerRef = useRef(null);
  const pendingDeltaRef = useRef(0);
  const isClosingRef = useRef(false);
  const hasHistoryEntryRef = useRef(false);
  const activeTokenRef = useRef(null);
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);

  const artwork = currentIndex !== null ? artworks[currentIndex] : null;
  const isOpen = Boolean(artwork);
  const mediaReady = Boolean(artwork && readyId === artwork.id);
  const ambientReady = Boolean(artwork && ambientReadyId === artwork.id);
  const isZoomable = Boolean(artwork && artwork.type === 'image' && mediaReady);
  const isZoomed = zoom > 1;

  const clampPan = useCallback((nextX, nextY, targetZoom) => {
    if (targetZoom <= 1) return { x: 0, y: 0 };
    const img = imgRef.current;
    const stage = stageRef.current;
    if (!img) return { x: nextX, y: nextY };
    const stageW = stage ? stage.clientWidth : img.offsetWidth;
    const stageH = stage ? stage.clientHeight : img.offsetHeight;
    const maxX = Math.max(0, (img.offsetWidth * targetZoom - stageW) / 2);
    const maxY = Math.max(0, (img.offsetHeight * targetZoom - stageH) / 2);
    return {
      x: clamp(nextX, -maxX, maxX),
      y: clamp(nextY, -maxY, maxY),
    };
  }, []);

  const applyZoom = useCallback(
    (nextZoomRaw) => {
      const nextZoom = Math.round(clamp(nextZoomRaw, MIN_ZOOM, MAX_ZOOM) * 100) / 100;
      setZoom(nextZoom);
      setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
    },
    [clampPan]
  );

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
    dragRef.current.active = false;
  }, []);

  useEffect(() => {
    resetZoom();
    if (!artwork) return;
    if (
      artwork.type === 'image' &&
      imgRef.current &&
      imgRef.current.complete &&
      imgRef.current.naturalWidth > 0
    ) {
      setReadyId(artwork.id);
    }
  }, [artwork, resetZoom]);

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
      setReadyId(null);
      setAmbientReadyId(null);
      setIsSwitching(false);
      pendingDeltaRef.current = 0;
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (switchTimerRef.current) {
        clearTimeout(switchTimerRef.current);
        switchTimerRef.current = null;
      }
    }
  }, [currentIndex]);

  useEffect(
    () => () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    },
    []
  );

  const requestNavigate = useCallback(
    (delta) => {
      if (isClosingRef.current || artworks.length <= 1) return;
      pendingDeltaRef.current += delta;
      setIsSwitching(true);

      if (switchTimerRef.current) {
        clearTimeout(switchTimerRef.current);
      }

      switchTimerRef.current = setTimeout(() => {
        switchTimerRef.current = null;
        const step = pendingDeltaRef.current;
        pendingDeltaRef.current = 0;
        if (step !== 0) {
          onNavigate(step);
        }
        setIsSwitching(false);
      }, SWITCH_DURATION_MS);
    },
    [artworks.length, onNavigate]
  );

  const requestClose = useCallback(() => {
    if (closeTimerRef.current) return;
    if (switchTimerRef.current) {
      clearTimeout(switchTimerRef.current);
      switchTimerRef.current = null;
      pendingDeltaRef.current = 0;
      setIsSwitching(false);
    }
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
        requestNavigate(1);
        return;
      }
      if (e.key === 'ArrowLeft' && !isClosingRef.current) {
        requestNavigate(-1);
        return;
      }
      if (isZoomable) {
        if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          applyZoom(zoom + ZOOM_STEP);
        } else if (e.key === '-') {
          e.preventDefault();
          applyZoom(zoom - ZOOM_STEP);
        } else if (e.key === '0') {
          e.preventDefault();
          resetZoom();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isZoomable, zoom, applyZoom, resetZoom, requestNavigate, requestClose]);

  const handleStageWheel = (e) => {
    if (!isZoomable) return;
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    applyZoom(zoom + delta);
  };

  const handleImgPointerDown = (e) => {
    if (!isZoomable || zoom <= 1) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleImgPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    setPan(clampPan(dragRef.current.originX + dx, dragRef.current.originY + dy, zoom));
  };

  const handleImgPointerUp = (e) => {
    if (!dragRef.current.active) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (dragRef.current.moved) {
      suppressClickRef.current = true;
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 40);
    }
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleImgClick = (e) => {
    e.stopPropagation();
    if (!isZoomable || suppressClickRef.current) return;
    if (zoom > 1) {
      resetZoom();
    } else {
      applyZoom(2);
    }
  };

  const handleBackdropClick = () => {
    if (suppressClickRef.current) return;
    requestClose();
  };

  if (!artwork) return null;

  const hasMultiple = artworks.length > 1;
  const mediaUrl = artwork.type === 'video' ? artwork.video : artwork.image;
  const fullDate = formatFullDate(artwork);
  const zoomPercent = `${Math.round(zoom * 100)}%`;

  return (
    <div
      className={`lightbox ${isClosing ? 'is-closing' : ''} ${
        isZoomed ? 'is-zoomed' : ''
      } ${isSwitching ? 'is-switching' : ''}`.trim()}
      style={{ '--accent': artwork.accent }}
      onClick={handleBackdropClick}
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
          onLoad={() => setAmbientReadyId(artwork.id)}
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
          {artwork.type === 'image' && (
            <div className="lightbox__zoom-controls" role="group" aria-label="Image zoom controls">
              <button
                type="button"
                className="lightbox__zoom-btn"
                onClick={() => applyZoom(zoom - ZOOM_STEP)}
                disabled={!isZoomable || zoom <= MIN_ZOOM}
                title="Zoom out (-)"
                aria-label="Zoom out"
              >
                <ZoomOut size={16} />
              </button>
              <button
                type="button"
                className="lightbox__zoom-level"
                onClick={resetZoom}
                disabled={!isZoomable || zoom === 1}
                title="Reset zoom (0)"
                aria-label={`Reset zoom, currently ${zoomPercent}`}
              >
                {zoomPercent}
              </button>
              <button
                type="button"
                className="lightbox__zoom-btn"
                onClick={() => applyZoom(zoom + ZOOM_STEP)}
                disabled={!isZoomable || zoom >= MAX_ZOOM}
                title="Zoom in (+)"
                aria-label="Zoom in"
              >
                <ZoomIn size={16} />
              </button>
            </div>
          )}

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

      <div
        ref={stageRef}
        className={`lightbox__stage ${isZoomed ? 'is-zoomed' : ''}`}
        onWheel={handleStageWheel}
      >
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
            onLoadedData={() => setReadyId(artwork.id)}
            onCanPlay={() => setReadyId(artwork.id)}
          />
        ) : (
          <img
            ref={imgRef}
            key={artwork.id}
            src={artwork.image}
            alt={artwork.title}
            draggable={false}
            className={`lightbox__media lightbox__media--zoomable ${mediaReady ? 'is-ready' : ''} ${
              isZoomed ? 'is-zoomed' : ''
            } ${isDragging ? 'is-dragging' : ''}`.trim()}
            style={{
              '--zoom': zoom,
              '--pan-x': `${pan.x}px`,
              '--pan-y': `${pan.y}px`,
            }}
            onClick={handleImgClick}
            onPointerDown={handleImgPointerDown}
            onPointerMove={handleImgPointerMove}
            onPointerUp={handleImgPointerUp}
            onPointerCancel={handleImgPointerUp}
            onLoad={() => setReadyId(artwork.id)}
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
              requestNavigate(-1);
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
              requestNavigate(1);
            }}
            aria-label="Next artwork"
          >
            <ChevronRight size={26} />
          </button>
        </div>
      )}

      <div className="lightbox__meta">
        <div
          key={`meta-${artwork.id}`}
          className="lightbox__meta-copy"
          onClick={(e) => e.stopPropagation()}
        >
          <h2>{artwork.title}</h2>
          <p className="lightbox__subtitle">
            <span>{artwork.subtitle}</span>
            {fullDate && (
              <>
                <span className="lightbox__sep" aria-hidden="true">
                  ·
                </span>
                <span className="lightbox__date">{fullDate}</span>
              </>
            )}
          </p>
          {artwork.note && <p className="lightbox__note">{artwork.note}</p>}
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
