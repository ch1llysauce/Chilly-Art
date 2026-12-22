import React, { useState, useEffect, useCallback } from 'react';
import { Menu, X, Sun, Moon } from 'lucide-react';
import LogoMark from './LogoMark';
import useScrollLock from '../hooks/useScrollLock';

const Navbar = ({ page, theme, onToggleTheme, onNavigate, onResetHome }) => {
  const [scrolled, setScrolled] = useState(false);
  const [toolsActive, setToolsActive] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useScrollLock(menuOpen);

  const updateScrollState = useCallback(() => {
    setScrolled(window.scrollY > 24);
    const toolsEl = document.getElementById('tools');
    if (!toolsEl) {
      setToolsActive(false);
      return;
    }
    const rect = toolsEl.getBoundingClientRect();
    const nearBottom =
      window.scrollY > 120 &&
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80;
    setToolsActive(rect.top <= window.innerHeight * 0.38 || nearBottom);
  }, []);

  useEffect(() => {
    updateScrollState();
    const onResize = () => {
      updateScrollState();
      if (window.innerWidth > 768) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', onResize);
    };
  }, [page, updateScrollState]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const scrollToTools = (e) => {
    if (e?.detail > 0) e.currentTarget.blur();
    setMenuOpen(false);
    const el = document.getElementById('tools');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNav = (e, targetPage) => {
    if (e?.detail > 0) e.currentTarget.blur();
    setMenuOpen(false);
    if (targetPage === page) {
      if (targetPage === 'home') onResetHome();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    onNavigate(targetPage);
  };

  const isHomeActive = page === 'home' && !toolsActive;
  const isGalleryActive = page === 'gallery' && !toolsActive;
  const isTimelineActive = page === 'timeline' && !toolsActive;

  return (
    <>
      <header
        className={`navbar ${scrolled || menuOpen ? 'navbar--scrolled' : ''} ${
          menuOpen ? 'navbar--menu-open' : ''
        }`.trim()}
      >
        <div className="container navbar__inner">
          <button
            type="button"
            className="navbar__brand"
            onClick={(e) => handleNav(e, 'home')}
            aria-label="Chilly.art home"
          >
            <LogoMark theme={theme} />
          </button>

          <div className="navbar__right">
            <nav className="navbar__links" aria-label="Primary navigation">
              <button
                type="button"
                className={isHomeActive ? 'is-active' : ''}
                onClick={(e) => handleNav(e, 'home')}
              >
                Home
              </button>
              <button
                type="button"
                className={isGalleryActive ? 'is-active' : ''}
                onClick={(e) => handleNav(e, 'gallery')}
              >
                Gallery
              </button>
              <button
                type="button"
                className={isTimelineActive ? 'is-active' : ''}
                onClick={(e) => handleNav(e, 'timeline')}
              >
                Timeline
              </button>
              <button
                type="button"
                className={toolsActive ? 'is-active' : ''}
                onClick={scrollToTools}
              >
                Tools &amp; Links
              </button>
            </nav>

            <button
              type="button"
              className="theme-toggle"
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                onToggleTheme();
              }}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              type="button"
              className="navbar__menu-btn"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="mobile-drawer" role="dialog" aria-label="Mobile menu">
            <div className="container mobile-drawer__inner">
              <button
                type="button"
                className={isHomeActive ? 'is-active' : ''}
                onClick={(e) => handleNav(e, 'home')}
              >
                Home
              </button>
              <button
                type="button"
                className={isGalleryActive ? 'is-active' : ''}
                onClick={(e) => handleNav(e, 'gallery')}
              >
                Gallery
              </button>
              <button
                type="button"
                className={isTimelineActive ? 'is-active' : ''}
                onClick={(e) => handleNav(e, 'timeline')}
              >
                Timeline
              </button>
              <button
                type="button"
                className={toolsActive ? 'is-active' : ''}
                onClick={scrollToTools}
              >
                Tools &amp; Links
              </button>
            </div>
          </div>
        )}
      </header>

      {menuOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
};

export default Navbar;
