import { useState, useRef, useEffect, useCallback } from 'react';
import { getVideoPreviewUrl } from '../data/artworks';

const PREVIEW_MAX_SECONDS = 4;
const FADE_OUT_MS = 280;

/**
 * Plays a muted 4-second video preview after a short hover-intent delay
 * on hover-capable devices, then fades smoothly back to the thumbnail.
 */
const useHoverVideoPreview = (artwork, delayMs = 200) => {
  const [isHovering, setIsHovering] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewSrc, setPreviewSrc] = useState(() => getVideoPreviewUrl(artwork?.video));

  const hoverTimerRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const playingRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearTimers();
    playingRef.current = false;
    setIsHovering(false);
    setShowPreview(false);
    setPreviewPlaying(false);
    setPreviewSrc(getVideoPreviewUrl(artwork?.video));
  }, [artwork?.id, artwork?.video, clearTimers]);

  useEffect(() => clearTimers, [clearTimers]);

  const finishPreview = useCallback(() => {
    playingRef.current = false;
    setPreviewPlaying(false);
    if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    fadeTimerRef.current = setTimeout(() => {
      fadeTimerRef.current = null;
      setShowPreview(false);
    }, FADE_OUT_MS);
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (!artwork || artwork.type !== 'video' || !artwork.video) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;

    setIsHovering(true);
    clearTimers();
    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null;
      playingRef.current = false;
      setPreviewPlaying(false);
      setShowPreview(true);
    }, delayMs);
  }, [artwork, clearTimers, delayMs]);

  const handleMouseLeave = useCallback(() => {
    clearTimers();
    playingRef.current = false;
    setIsHovering(false);
    setPreviewPlaying(false);
    setShowPreview(false);
  }, [clearTimers]);

  const videoProps = {
    src: previewSrc,
    muted: true,
    playsInline: true,
    autoPlay: true,
    preload: 'auto',
    'aria-hidden': true,
    onLoadedMetadata: (e) => {
      e.currentTarget.muted = true;
      e.currentTarget.play().catch(() => {});
    },
    onPlaying: () => {
      playingRef.current = true;
      setPreviewPlaying(true);
    },
    onTimeUpdate: (e) => {
      if (e.currentTarget.currentTime >= PREVIEW_MAX_SECONDS && playingRef.current) {
        finishPreview();
      }
    },
    onEnded: finishPreview,
    onError: () => {
      if (artwork?.video && previewSrc !== artwork.video) {
        setPreviewSrc(artwork.video);
      } else {
        handleMouseLeave();
      }
    },
  };

  return {
    isHovering,
    showPreview,
    previewPlaying,
    handlers: {
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
    },
    videoProps,
  };
};

export default useHoverVideoPreview;
