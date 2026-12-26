import React, { useEffect, useState } from 'react';

const PALETTES = [
  { upper: '#541C2A', panel: '#F3EBDD', sole: '#F3EBDD', stroke: '#251B1D' },
  { upper: '#251B1D', panel: '#805D55', sole: '#F3EBDD', stroke: '#251B1D' },
  { upper: '#805D55', panel: '#F3EBDD', sole: '#541C2A', stroke: '#251B1D' },
  { upper: '#F3EBDD', panel: '#541C2A', sole: '#251B1D', stroke: '#541C2A' },
];

/** Renders one of four minimalist SneakerX footwear silhouettes in brand colors. */
function SneakerGlyph({ silhouette, palette, className }) {
  const { upper, panel, sole, stroke } = palette;

  if (silhouette === 'high-top') {
    return (
      <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M14 48C14 43 16 34 22 27L28 11C30 8 36 8 39 12L46 21C51 27 59 31 69 32L79 35C84 37 86 43 85 48H14Z"
          fill={upper}
          stroke={stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M32 16L43 27L55 34L36 39L24 31L32 16Z"
          fill={panel}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M13 48H86C86 52 83 55 78 55H19C15 55 13 52 13 48Z"
          fill={sole}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M37 18L44 16M40 23L47 21M44 28L51 26" stroke={panel} strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }

  if (silhouette === 'basketball') {
    return (
      <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 47C12 40 16 32 23 27L31 15C35 12 41 13 45 18C51 26 60 30 72 32C80 34 86 39 85 47H12Z"
          fill={upper}
          stroke={stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M27 29C37 33 48 33 58 29L65 37C52 43 36 43 22 38L27 29Z"
          fill={panel}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M11 47H86C86 52 82 56 76 56H18C13 56 11 52 11 47Z"
          fill={sole}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="52" y="49" width="14" height="4" rx="2" fill={upper} />
      </svg>
    );
  }

  if (silhouette === 'running') {
    return (
      <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M11 46C12 39 17 31 24 27L35 20C39 18 44 19 48 23C55 30 65 32 77 33C84 34 87 40 86 46H11Z"
          fill={upper}
          stroke={stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M36 27C47 34 61 36 74 36L63 42C50 43 38 40 29 33L36 27Z"
          fill={panel}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M9 46H88C87 52 81 55 72 55L17 53C11 53 8 50 9 46Z"
          fill={sole}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M41 24L47 21M46 28L52 25" stroke={panel} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 47C13 41 17 33 24 29L35 22C39 20 44 21 48 25C55 31 64 33 76 35C82 36 86 41 85 47H12Z"
        fill={upper}
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M27 34L54 31L66 37L38 41L27 34Z"
        fill={panel}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M11 47H86C86 52 82 55 77 55H17C13 55 11 52 11 47Z"
        fill={sole}
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SILHOUETTES = ['high-top', 'low-top', 'basketball', 'running'];

/** Deterministic particle catalog with depth tiers, speeds, drift amplitudes, and responsive visibility. */
const SNEAKER_PARTICLES = [
  { id: 1, left: '3%', size: 48, depth: 'near', sIdx: 0, pIdx: 0, fall: 13.5, delay: -2.1, sway: 28, swayDur: 4.8, swayDelay: -1.4, rotFrom: -18, rotTo: 16, rotDur: 5.5, rotDelay: -0.8, vis: 'all' },
  { id: 2, left: '8%', size: 28, depth: 'far', sIdx: 2, pIdx: 2, fall: 24.0, delay: -14.5, sway: 18, swayDur: 6.4, swayDelay: -3.1, rotFrom: 14, rotTo: -16, rotDur: 7.4, rotDelay: -2.5, vis: 'tablet' },
  { id: 3, left: '13%', size: 38, depth: 'mid', sIdx: 3, pIdx: 1, fall: 18.2, delay: -7.8, sway: 24, swayDur: 5.3, swayDelay: -2.2, rotFrom: -22, rotTo: 12, rotDur: 6.1, rotDelay: -1.1, vis: 'all' },
  { id: 4, left: '18%', size: 54, depth: 'near', sIdx: 1, pIdx: 3, fall: 12.4, delay: -10.3, sway: 30, swayDur: 4.4, swayDelay: -0.7, rotFrom: 12, rotTo: -20, rotDur: 5.2, rotDelay: -3.4, vis: 'desktop' },
  { id: 5, left: '23%', size: 30, depth: 'far', sIdx: 0, pIdx: 2, fall: 25.5, delay: -5.2, sway: 16, swayDur: 7.1, swayDelay: -4.0, rotFrom: -14, rotTo: 18, rotDur: 8.2, rotDelay: -1.9, vis: 'all' },
  { id: 6, left: '28%', size: 42, depth: 'mid', sIdx: 2, pIdx: 0, fall: 17.0, delay: -15.8, sway: 22, swayDur: 5.6, swayDelay: -1.8, rotFrom: 18, rotTo: -14, rotDur: 6.4, rotDelay: -4.2, vis: 'tablet' },
  { id: 7, left: '33%', size: 26, depth: 'far', sIdx: 3, pIdx: 3, fall: 23.2, delay: -9.4, sway: 15, swayDur: 6.8, swayDelay: -2.6, rotFrom: -12, rotTo: 22, rotDur: 7.8, rotDelay: -0.6, vis: 'desktop' },
  { id: 8, left: '38%', size: 50, depth: 'near', sIdx: 1, pIdx: 1, fall: 14.1, delay: -3.6, sway: 26, swayDur: 4.9, swayDelay: -3.5, rotFrom: 16, rotTo: -18, rotDur: 5.8, rotDelay: -2.1, vis: 'all' },
  { id: 9, left: '43%', size: 36, depth: 'mid', sIdx: 0, pIdx: 3, fall: 19.4, delay: -12.1, sway: 20, swayDur: 5.9, swayDelay: -1.0, rotFrom: -20, rotTo: 14, rotDur: 6.7, rotDelay: -3.8, vis: 'tablet' },
  { id: 10, left: '48%', size: 28, depth: 'far', sIdx: 2, pIdx: 1, fall: 26.2, delay: -18.7, sway: 16, swayDur: 7.2, swayDelay: -4.4, rotFrom: 10, rotTo: -22, rotDur: 8.5, rotDelay: -1.3, vis: 'all' },
  { id: 11, left: '53%', size: 46, depth: 'near', sIdx: 3, pIdx: 0, fall: 13.0, delay: -6.4, sway: 29, swayDur: 4.6, swayDelay: -2.8, rotFrom: -16, rotTo: 20, rotDur: 5.1, rotDelay: -0.9, vis: 'desktop' },
  { id: 12, left: '58%', size: 39, depth: 'mid', sIdx: 1, pIdx: 2, fall: 16.8, delay: -1.9, sway: 23, swayDur: 5.4, swayDelay: -0.5, rotFrom: 20, rotTo: -12, rotDur: 6.2, rotDelay: -2.7, vis: 'all' },
  { id: 13, left: '63%', size: 27, depth: 'far', sIdx: 0, pIdx: 1, fall: 24.8, delay: -11.6, sway: 17, swayDur: 6.6, swayDelay: -3.3, rotFrom: -15, rotTo: 15, rotDur: 7.9, rotDelay: -4.1, vis: 'tablet' },
  { id: 14, left: '68%', size: 52, depth: 'near', sIdx: 2, pIdx: 3, fall: 12.8, delay: -8.9, sway: 27, swayDur: 4.7, swayDelay: -1.6, rotFrom: 14, rotTo: -19, rotDur: 5.4, rotDelay: -2.4, vis: 'all' },
  { id: 15, left: '73%', size: 36, depth: 'mid', sIdx: 3, pIdx: 2, fall: 18.6, delay: -16.4, sway: 21, swayDur: 5.7, swayDelay: -2.9, rotFrom: -19, rotTo: 16, rotDur: 6.5, rotDelay: -0.4, vis: 'desktop' },
  { id: 16, left: '78%', size: 29, depth: 'far', sIdx: 1, pIdx: 0, fall: 22.9, delay: -4.7, sway: 18, swayDur: 6.5, swayDelay: -1.2, rotFrom: 16, rotTo: -15, rotDur: 7.6, rotDelay: -3.2, vis: 'all' },
  { id: 17, left: '83%', size: 49, depth: 'near', sIdx: 0, pIdx: 2, fall: 13.8, delay: -13.2, sway: 28, swayDur: 4.5, swayDelay: -3.7, rotFrom: -13, rotTo: 21, rotDur: 5.6, rotDelay: -1.7, vis: 'tablet' },
  { id: 18, left: '87%', size: 40, depth: 'mid', sIdx: 2, pIdx: 1, fall: 17.5, delay: -7.1, sway: 22, swayDur: 5.2, swayDelay: -0.9, rotFrom: 18, rotTo: -16, rotDur: 6.0, rotDelay: -2.9, vis: 'all' },
  { id: 19, left: '91%', size: 26, depth: 'far', sIdx: 3, pIdx: 0, fall: 25.0, delay: -19.5, sway: 14, swayDur: 6.9, swayDelay: -2.1, rotFrom: -17, rotTo: 14, rotDur: 8.1, rotDelay: -1.5, vis: 'desktop' },
  { id: 20, left: '95%', size: 44, depth: 'mid', sIdx: 1, pIdx: 3, fall: 15.6, delay: -5.8, sway: 20, swayDur: 5.1, swayDelay: -3.4, rotFrom: 12, rotTo: -18, rotDur: 5.9, rotDelay: -0.7, vis: 'all' },
];

const DEPTH_STYLES = {
  far: 'opacity-[0.18] blur-[0.4px]',
  mid: 'opacity-[0.28]',
  near: 'opacity-[0.38] drop-shadow-[0_6px_10px_rgba(37,27,29,0.18)]',
};

const VISIBILITY_CLASSES = {
  all: 'block',
  tablet: 'hidden sm:block',
  desktop: 'hidden lg:block',
};

/** Global snowfall-inspired animated falling sneaker backdrop positioned behind page content. */
export default function FallingSneakers() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    setReducedMotion(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="falling-sneakers-layer fixed inset-0 z-[5] pointer-events-none overflow-hidden select-none"
    >
      {SNEAKER_PARTICLES.map((item) => {
        const silhouette = SILHOUETTES[item.sIdx];
        const palette = PALETTES[item.pIdx];
        const depthClass = DEPTH_STYLES[item.depth];
        const visClass = VISIBILITY_CLASSES[item.vis];

        return (
          <div
            key={item.id}
            className={`sneaker-fall absolute top-0 ${visClass}`}
            style={{
              left: item.left,
              '--sx-fall-duration': `${item.fall}s`,
              '--sx-fall-delay': `${item.delay}s`,
            }}
          >
            <div
              className="sneaker-sway"
              style={{
                '--sx-sway': `${item.sway}px`,
                '--sx-sway-duration': `${item.swayDur}s`,
                '--sx-sway-delay': `${item.swayDelay}s`,
              }}
            >
              <div
                className={`sneaker-tumble ${depthClass} scale-75 sm:scale-90 lg:scale-100`}
                style={{
                  width: `${item.size}px`,
                  '--sx-rot-from': `${item.rotFrom}deg`,
                  '--sx-rot-to': `${item.rotTo}deg`,
                  '--sx-rot-duration': `${item.rotDur}s`,
                  '--sx-rot-delay': `${item.rotDelay}s`,
                }}
              >
                <SneakerGlyph
                  silhouette={silhouette}
                  palette={palette}
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
