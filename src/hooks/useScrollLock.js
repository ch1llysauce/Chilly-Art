import { useEffect } from 'react';

const SCROLL_KEYS = new Set([
  ' ',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  'ArrowUp',
  'ArrowDown',
]);

/**
 * Blocks wheel, touch, and keyboard scrolling while `locked` is true
 * without toggling `overflow: hidden`, preventing scrollbar layout shifts.
 */
const useScrollLock = (locked) => {
  useEffect(() => {
    if (!locked) return undefined;

    const preventScroll = (e) => {
      e.preventDefault();
    };

    const preventScrollKeys = (e) => {
      if (SCROLL_KEYS.has(e.key)) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventScrollKeys);
    return () => {
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventScrollKeys);
    };
  }, [locked]);
};

export default useScrollLock;
