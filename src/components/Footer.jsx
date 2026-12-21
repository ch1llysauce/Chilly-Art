import React from 'react';
import { ExternalLink } from 'lucide-react';
import blenderLogo from '../assets/logos/Blender_logo_no_text.svg.png';
import aeLogo from '../assets/logos/Adobe_After_Effects.png';
import prLogo from '../assets/logos/Adobe_Premiere_Pro.png';
import { SOFTWARE_TOOLS, SOCIAL_LINKS } from '../data/artworks';

const LOGOS = {
  blender: blenderLogo,
  'after-effects': aeLogo,
  'premiere-pro': prLogo,
};

const InstagramIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const YouTubeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
  </svg>
);

const blurOnPointerClick = (e) => {
  if (e.detail > 0) e.currentTarget.blur();
};

const Footer = () => {
  return (
    <footer className="site-footer">
      <section className="tools-section" id="tools">
        <div className="container">
          <div className="section-heading section-heading--left tools-section__heading">
            <h2>Tools Behind the Renders</h2>
          </div>

          <div className="pipeline-strip">
            {SOFTWARE_TOOLS.map((tool) => (
              <a
                key={tool.id}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="pipeline-item"
                style={{ '--accent': tool.accent }}
                onClick={blurOnPointerClick}
              >
                <div className="pipeline-item__head">
                  <div className="pipeline-item__logo">
                    <img src={LOGOS[tool.id]} alt={`${tool.name} logo`} />
                  </div>
                  <div>
                    <h3>{tool.name}</h3>
                    <span className="pipeline-item__role">{tool.role}</span>
                  </div>
                  <ExternalLink size={14} className="pipeline-item__ext" aria-hidden="true" />
                </div>
                <p className="pipeline-item__desc">{tool.description}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="connect-section" id="connect">
        <div className="container connect-section__inner">
          <div className="connect-copy">
            <h2>Socials</h2>
            <p>Full animations and short render reels.</p>
          </div>

          <div className="social-pills">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`social-pill social-pill--${social.id}`}
                onClick={blurOnPointerClick}
              >
                {social.id === 'instagram' ? <InstagramIcon /> : <YouTubeIcon />}
                <div>
                  <strong>{social.label}</strong>
                  <span>{social.handle}</span>
                </div>
                <ExternalLink size={14} className="social-pill__ext" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="footer-bottom">
        <div className="container footer-bottom__inner">
          <p>
            Made by <strong>chillysauce</strong>
          </p>
          <span>Chilly.art · Render Gallery</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
