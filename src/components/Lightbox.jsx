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
const DOUBLE_TAP_MS = 300;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

const getPointerDistance = (p1, p2) => Math.hypot(p2.x - p1.x, p2.y - p1.y);
const getPointerMidpoint = (p1, p2) => ({
  x: (p1.x + p2.x) / 2,
  y: (p1.y + p2.y) / 2,
});

const Lightbox = ({ artworks, currentIndex, showCounter = true, onClose, onNavigate }) => {
  const [readyId, setReadyId] = useState(null);
  const [ambientReadyId, setAmbientReadyId] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isStageClipped, setIsStageClipped] = useState(false);

  const closeTimerRef = useRef(null);
  const switchTimerRef = useRef(null);
  const clipTimerRef = useRef(null);
  const pendingDeltaRef = useRef(0);
  const isClosingRef = useRef(false);
  const hasHistoryEntryRef = useRef(false);
  const activeTokenRef = useRef(null);
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  const pointersRef = useRef(new Map());
  const pinchRef = useRef({
    active: false,
    startDist: 0,
    startZoom: 1,
    startPanX: 0,
    startPanY: 0,
    startMidX: 0,
    startMidY: 0,
  });
  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });
  const hadGestureRef = useRef(false);
  const downOnImgRef = useRef(false);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef(null);
  const lastTouchTapRef = useRef(0);
  const lastPointerTypeRef = useRef('mouse');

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

  const commitZoomPan = useCallback(
    (nextZoomRaw, nextPanX, nextPanY) => {
      const nextZoom = Math.round(clamp(nextZoomRaw, MIN_ZOOM, MAX_ZOOM) * 100) / 100;
      const clamped = clampPan(nextPanX, nextPanY, nextZoom);
      zoomRef.current = nextZoom;
      panRef.current = clamped;
      setZoom(nextZoom);
      setPan(clamped);
    },
    [clampPan]
  );

  const applyZoom = useCallback(
    (nextZoomRaw) => {
      commitZoomPan(nextZoomRaw, panRef.current.x, panRef.current.y);
    },
    [commitZoomPan]
  );

  const resetZoom = useCallback(() => {
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
    pointersRef.current.clear();
    pinchRef.current.active = false;
    dragRef.current.active = false;
    hadGestureRef.current = false;
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
  }, []);

  // Keep stage overflow clipped until the 220ms zoom-out animation finishes
  useEffect(() => {
    if (clipTimerRef.current) {
      clearTimeout(clipTimerRef.current);
      clipTimerRef.current = null;
    }
    if (isZoomed) {
      setIsStageClipped(true);
    } else if (isStageClipped) {
      clipTimerRef.current = setTimeout(() => {
        clipTimerRef.current = null;
        setIsStageClipped(false);
      }, 240);
    }
  }, [isZoomed, isStageClipped]);

  // Re-clamp pan bounds after zoom toggles (meta collapse/expand) or viewport/orientation resizes
  useEffect(() => {
    if (!isZoomed) return undefined;
    const reclamp = () => {
      const clamped = clampPan(panRef.current.x, panRef.current.y, zoomRef.current);
      if (clamped.x !== panRef.current.x || clamped.y !== panRef.current.y) {
        panRef.current = clamped;
        setPan(clamped);
      }
    };
    const raf = requestAnimationFrame(reclamp);
    const settleTimer = setTimeout(reclamp, 250);
    window.addEventListener('resize', reclamp);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settleTimer);
      window.removeEventListener('resize', reclamp);
    };
  }, [isZoomed, clampPan]);

  useEffect(() => {
    if (clipTimerRef.current) {
      clearTimeout(clipTimerRef.current);
      clipTimerRef.current = null;
    }
    setIsStageClipped(false);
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
      if (clipTimerRef.current) clearTimeout(clipTimerRef.current);
      if (suppressTimerRef.current) clearTimeout(suppressTimerRef.current);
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
    applyZoom(zoomRef.current + delta);
  };

  const handleStagePointerDown = (e) => {
    if (!isZoomable) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    lastPointerTypeRef.current = e.pointerType;

    // On mouse, only start tracking when dragging a zoomed image
    if (e.pointerType === 'mouse' && (zoomRef.current <= 1 || e.target !== imgRef.current)) {
      return;
    }

    if (e.pointerType === 'touch') {
      // Allow backdrop tap-to-close if single touch is outside image at 1x,
      // but still track so a second finger can start pinch anywhere on the stage.
      e.currentTarget.setPointerCapture(e.pointerId);
    } else {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    if (pointersRef.current.size === 0) {
      downOnImgRef.current = e.target === imgRef.current;
    }

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const startDist = Math.max(1, getPointerDistance(p1, p2));
      const mid = getPointerMidpoint(p1, p2);
      dragRef.current.active = false;
      pinchRef.current = {
        active: true,
        startDist,
        startZoom: zoomRef.current,
        startPanX: panRef.current.x,
        startPanY: panRef.current.y,
        startMidX: mid.x,
        startMidY: mid.y,
      };
      hadGestureRef.current = true;
      setIsDragging(true);
    } else if (pointersRef.current.size === 1 && zoomRef.current > 1) {
      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: panRef.current.x,
        originY: panRef.current.y,
        moved: false,
      };
      setIsDragging(true);
    }
  };

  const handleStagePointerMove = (e) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    if (pointersRef.current.size === 0) {
      downOnImgRef.current = e.target === imgRef.current;
    }

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchRef.current.active) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const dist = getPointerDistance(p1, p2);
      const mid = getPointerMidpoint(p1, p2);
      const nextZoom = pinchRef.current.startZoom * (dist / pinchRef.current.startDist);
      const nextPanX = pinchRef.current.startPanX + (mid.x - pinchRef.current.startMidX);
      const nextPanY = pinchRef.current.startPanY + (mid.y - pinchRef.current.startMidY);
      commitZoomPan(nextZoom, nextPanX, nextPanY);
      return;
    }

    if (pointersRef.current.size === 1 && dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragRef.current.moved = true;
        hadGestureRef.current = true;
      }
      commitZoomPan(
        zoomRef.current,
        dragRef.current.originX + dx,
        dragRef.current.originY + dy
      );
    }
  };

  const handleStagePointerUp = (e) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.delete(e.pointerId);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    // Smoothly hand off from 2-finger pinch to 1-finger pan if still zoomed
    if (pinchRef.current.active && pointersRef.current.size === 1) {
      pinchRef.current.active = false;
      if (zoomRef.current > 1) {
        const [[remId, remPos]] = Array.from(pointersRef.current.entries());
        dragRef.current = {
          active: true,
          pointerId: remId,
          startX: remPos.x,
          startY: remPos.y,
          originX: panRef.current.x,
          originY: panRef.current.y,
          moved: true,
        };
      } else {
        setIsDragging(false);
      }
      return;
    }

    if (pointersRef.current.size === 0) {
      const wasGesture = hadGestureRef.current || dragRef.current.moved;
      const startedOnImg = downOnImgRef.current;
      pinchRef.current.active = false;
      dragRef.current.active = false;
      hadGestureRef.current = false;
      downOnImgRef.current = false;
      setIsDragging(false);

      const suppressNextClick = (ms = 80) => {
        suppressClickRef.current = true;
        if (suppressTimerRef.current) clearTimeout(suppressTimerRef.current);
        suppressTimerRef.current = setTimeout(() => {
          suppressTimerRef.current = null;
          suppressClickRef.current = false;
        }, ms);
      };

      if (wasGesture) {
        suppressNextClick(100);
        return;
      }

      // Clean tap/click on the image: prevent synthetic stage click from closing Lightbox
      if (startedOnImg) {
        suppressNextClick(350);
        if (e.pointerType === 'touch') {
          const now = Date.now();
          if (now - lastTouchTapRef.current <= DOUBLE_TAP_MS) {
            lastTouchTapRef.current = 0;
            if (zoomRef.current > 1) {
              resetZoom();
            } else {
              applyZoom(2);
            }
          } else {
            lastTouchTapRef.current = now;
          }
        } else if (zoomRef.current > 1) {
          resetZoom();
        } else {
          applyZoom(2);
        }
      }
    }
  };

  const handleImgClick = (e) => {
    e.stopPropagation();
    if (!isZoomable || suppressClickRef.current) return;
    // Touch uses double-tap (handled on pointerUp) + 2-finger pinch; mouse uses single click
    if (lastPointerTypeRef.current === 'touch') return;
    if (zoomRef.current > 1) {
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
        className={`lightbox__stage ${isZoomable ? 'is-zoomable' : ''} ${
          isStageClipped ? 'is-clipped' : ''
        }`.trim()}
        onWheel={handleStageWheel}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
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
