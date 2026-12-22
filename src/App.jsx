import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  X,
  ArrowUp,
  ArrowRight,
  Film,
  Image as ImageIcon,
  LayoutGrid,
} from 'lucide-react';
import { ARTWORKS, CATEGORIES } from './data/artworks';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ArtworkCard from './components/ArtworkCard';
import Timeline from './components/Timeline';
import Lightbox from './components/Lightbox';
import Footer from './components/Footer';

const shuffleList = (items) => {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
};

const getInitialTheme = () => {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
  }
  return 'dark';
};

const getRouteFromLocation = () => {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash;
  if (hash === '#/gallery') return 'gallery';
  if (hash === '#/timeline') return 'timeline';

  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/gallery') return 'gallery';
  if (path === '/timeline') return 'timeline';
  return 'home';
};

const getPathForPage = (targetPage) => {
  if (targetPage === 'gallery') return '/gallery';
  if (targetPage === 'timeline') return '/timeline';
  return '/';
};

const App = () => {
  const [page, setPage] = useState(getRouteFromLocation);
  const pageRef = useRef(page);
  const [theme, setTheme] = useState(getInitialTheme);
  const [activeCategory, setActiveCategory] = useState('all');
  const [mediaFilter, setMediaFilter] = useState('all'); // 'all' | 'video' | 'image'
  const [searchQuery, setSearchQuery] = useState('');
  const [homeReel] = useState(() => shuffleList(ARTWORKS));
  const [lightboxState, setLightboxState] = useState({
    list: ARTWORKS,
    index: null,
    showCounter: true,
  });
  const [showTopBtn, setShowTopBtn] = useState(false);
  const themeTimerRef = useRef(null);

  const videoCount = useMemo(
    () => ARTWORKS.filter((item) => item.type === 'video').length,
    []
  );

  const categoryCounts = useMemo(() => {
    const counts = { all: ARTWORKS.length };
    for (const art of ARTWORKS) {
      counts[art.category] = (counts[art.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredArtworks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARTWORKS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (mediaFilter !== 'all' && item.type !== mediaFilter) return false;
      if (q) {
        const haystack = `${item.title} ${item.subtitle} ${item.category} ${item.tools.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [activeCategory, mediaFilter, searchQuery]);

  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  // Clean up any legacy #/, #/gallery, #/timeline URLs to clean paths on load
  useEffect(() => {
    const hash = window.location.hash;
    if (hash === '#/' || hash === '#/gallery' || hash === '#/timeline') {
      const cleanPath = getPathForPage(getRouteFromLocation());
      window.history.replaceState(window.history.state, '', cleanPath);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const nextPage = getRouteFromLocation();
      if (nextPage === pageRef.current) return;
      pageRef.current = nextPage;
      setLightboxState((prev) => (prev.index === null ? prev : { ...prev, index: null }));
      setPage(nextPage);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // ignore storage errors
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'light' ? '#f8fafc' : '#07090f');
    }
  }, [theme]);

  useEffect(() => {
    const handleScroll = () => setShowTopBtn(window.scrollY > 420);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateTo = useCallback((targetPage) => {
    const targetPath = getPathForPage(targetPage);
    const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
    if (currentPath !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
      window.scrollTo(0, 0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    pageRef.current = targetPage;
    setPage(targetPage);
  }, []);

  useEffect(
    () => () => {
      if (themeTimerRef.current) {
        clearTimeout(themeTimerRef.current);
      }
    },
    []
  );

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof document === 'undefined') {
      setTheme(nextTheme);
      return;
    }

    const root = document.documentElement;
    root.classList.add('is-theme-switching');
    if (themeTimerRef.current) clearTimeout(themeTimerRef.current);
    setTheme(nextTheme);
    themeTimerRef.current = setTimeout(() => {
      themeTimerRef.current = null;
      root.classList.remove('is-theme-switching');
    }, 260);
  }, [theme]);

  const openFromHomeReel = useCallback(
    (index) => {
      if (homeReel.length === 0) return;
      setLightboxState({
        list: homeReel,
        index: index % homeReel.length,
        showCounter: false,
      });
    },
    [homeReel]
  );

  const openFromGallery = useCallback(
    (artwork) => {
      const idx = filteredArtworks.findIndex((a) => a.id === artwork.id);
      if (idx !== -1) {
        setLightboxState({ list: filteredArtworks, index: idx, showCounter: true });
      }
    },
    [filteredArtworks]
  );

  const openFromSpotlight = useCallback((artwork) => {
    const idx = ARTWORKS.findIndex((a) => a.id === artwork.id);
    if (idx !== -1) {
      setLightboxState({ list: ARTWORKS, index: idx, showCounter: false });
    }
  }, []);

  const openFromTimeline = useCallback((list, artwork) => {
    const idx = list.findIndex((a) => a.id === artwork.id);
    if (idx !== -1) {
      setLightboxState({ list, index: idx, showCounter: true });
    }
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxState((prev) => ({ ...prev, index: null }));
  }, []);

  const navigateLightbox = useCallback((delta) => {
    setLightboxState((prev) => {
      if (prev.index === null || prev.list.length === 0) return prev;
      const nextIndex = (prev.index + delta + prev.list.length) % prev.list.length;
      return { ...prev, index: nextIndex };
    });
  }, []);

  const resetFilters = () => {
    setActiveCategory('all');
    setMediaFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="app-shell">
      <Navbar
        page={page}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigateTo}
        onResetHome={resetFilters}
      />

      <main>
        {page === 'home' ? (
          <>
            <Hero
              artworks={ARTWORKS}
              totalCount={ARTWORKS.length}
              videoCount={videoCount}
              onOpenArtwork={openFromSpotlight}
              onBrowseGallery={() => navigateTo('gallery')}
              onOpenTimeline={() => navigateTo('timeline')}
            />

            <section className="home-preview">
              <div className="container">
                <div className="home-preview__header">
                  <div className="section-heading section-heading--left">
                    <h2>Render Reel</h2>
                  </div>
                </div>
              </div>

              <div className="marquee-viewport">
                <div className="marquee-track">
                  {[...homeReel, ...homeReel].map((artwork, idx) => (
                    <ArtworkCard
                      key={`${artwork.id}-${idx}`}
                      artwork={artwork}
                      className="marquee-card"
                      isDuplicate={idx >= homeReel.length}
                      onSelect={() => openFromHomeReel(idx)}
                    />
                  ))}
                </div>
              </div>

              <div className="container">
                <div className="gallery-more">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => navigateTo('gallery')}
                  >
                    View All {ARTWORKS.length} Renders
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </section>
          </>
        ) : page === 'timeline' ? (
          <Timeline artworks={ARTWORKS} onOpenArtwork={openFromTimeline} />
        ) : (
          <section className="gallery-section gallery-section--page" id="gallery">
            <div className="container">
              <div className="gallery-header">
                <div className="section-heading section-heading--left">
                  <h2>All Renders</h2>
                </div>

                <div className="gallery-controls">
                  <div className="search-box">
                    <Search size={16} className="search-box__icon" aria-hidden="true" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search renders or tools..."
                      aria-label="Search artworks"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="search-box__clear"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  <div className="media-toggle" role="group" aria-label="Filter by media type">
                    <button
                      type="button"
                      className={mediaFilter === 'all' ? 'is-active' : ''}
                      onClick={() => setMediaFilter('all')}
                    >
                      <LayoutGrid size={14} />
                      All
                    </button>
                    <button
                      type="button"
                      className={mediaFilter === 'video' ? 'is-active' : ''}
                      onClick={() => setMediaFilter('video')}
                    >
                      <Film size={14} />
                      Videos
                    </button>
                    <button
                      type="button"
                      className={mediaFilter === 'image' ? 'is-active' : ''}
                      onClick={() => setMediaFilter('image')}
                    >
                      <ImageIcon size={14} />
                      Stills
                    </button>
                  </div>
                </div>
              </div>

              <div className="category-bar" role="tablist" aria-label="Artwork categories">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat.id}
                    className={`cat-pill ${activeCategory === cat.id ? 'is-active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    <span>{cat.label}</span>
                    <span className="cat-pill__count">{categoryCounts[cat.id] || 0}</span>
                  </button>
                ))}
              </div>

              {filteredArtworks.length > 0 ? (
                <div className="masonry-grid" key={`${activeCategory}-${mediaFilter}`}>
                  {filteredArtworks.map((artwork) => (
                    <ArtworkCard
                      key={artwork.id}
                      artwork={artwork}
                      onSelect={openFromGallery}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>No renders matched your current filter.</p>
                  <button type="button" className="btn btn--ghost" onClick={resetFilters}>
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <Footer />

      <button
        type="button"
        className={`back-to-top ${showTopBtn ? 'is-visible' : ''}`}
        onClick={(e) => {
          if (e.detail > 0) e.currentTarget.blur();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        aria-label="Back to top"
      >
        <ArrowUp size={18} />
      </button>

      <Lightbox
        artworks={lightboxState.list}
        currentIndex={lightboxState.index}
        showCounter={lightboxState.showCounter}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
      />
    </div>
  );
};

export default App;
