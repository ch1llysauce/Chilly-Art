import React, { useId } from 'react';

/**
 * [C] viewfinder logo mark — sister mark to Chilly.dev's <C/> tag.
 */
const LogoMark = ({ theme = 'dark', showWordmark = true }) => {
  const uid = useId();
  const isDark = theme !== 'light';
  const gradientId = `${uid}-${isDark ? 'dark' : 'light'}`;

  return (
    <span className="logo-mark">
      <svg
        width="34"
        height="24"
        viewBox="0 0 136 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="logo-mark__svg"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            {isDark ? (
              <>
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#22d3ee" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0891b2" />
              </>
            )}
          </linearGradient>
        </defs>

        <g stroke={`url(#${gradientId})`} strokeLinecap="square" strokeLinejoin="miter">
          <path d="M 8 30 L 8 8 L 30 8" strokeWidth="7" />
          <path d="M 106 8 L 128 8 L 128 30" strokeWidth="7" />
          <path d="M 8 66 L 8 88 L 30 88" strokeWidth="7" />
          <path d="M 106 88 L 128 88 L 128 66" strokeWidth="7" />
        </g>

        <path
          d="M 84 33 A 21 21 0 1 0 84 63"
          stroke={`url(#${gradientId})`}
          strokeWidth="9.5"
          strokeLinecap="butt"
        />
      </svg>

      {showWordmark && <span className="navbar__title">Chilly.art</span>}
    </span>
  );
};

export default LogoMark;
