import React, { useEffect, useState } from 'react';

/** Displays a sneaker photo with optional fallbackSrc before showing the editorial SVG placeholder. */
export default function SneakerImage({
  src,
  fallbackSrc = '',
  alt = 'Sneaker',
  brand = 'SNEAKERX',
  category = '',
  className = '',
  style,
  compact = false,
}) {
  const [activeSrc, setActiveSrc] = useState(src || fallbackSrc || '');
  const [failed, setFailed] = useState(!(src || fallbackSrc));

  useEffect(() => {
    setActiveSrc(src || fallbackSrc || '');
    setFailed(!(src || fallbackSrc));
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
      return;
    }
    setFailed(true);
  };

  if (!failed && activeSrc) {
    return (
      <img
        src={activeSrc}
        alt={alt}
        className={className}
        style={style}
        onError={handleError}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`${className} flex flex-col items-center justify-center relative overflow-hidden bg-light-surface-container-low select-none`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 65% 35%, rgba(71,71,71,0.12), transparent 60%)',
        }}
      />
      <svg
        viewBox="0 0 180 96"
        className={`${compact ? 'w-4/5 h-4/5' : 'w-3/5 h-3/5'} relative z-10 text-light-on-surface`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M20 62C20 55 24 44 33 38L52 24C56 21 62 22 66 26C73 34 84 36 96 31L109 25C114 23 120 26 123 32L133 48C144 51 160 54 162 63C164 70 157 74 148 74H28C22 74 20 69 20 62Z"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinejoin="round"
          fill="rgba(71,71,71,0.06)"
        />
        <path
          d="M21 66H160"
          stroke="rgba(71,71,71,0.45)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M72 34L88 45M84 31L98 41"
          stroke="rgba(71,71,71,0.65)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <div className="relative z-10 mt-2 px-3 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-light-on-surface-variant">
            {brand} {category ? `· ${category}` : ''}
          </p>
          <p className="font-title text-xs text-light-on-surface truncate max-w-[180px] mt-0.5">
            {alt}
          </p>
        </div>
      )}
    </div>
  );
}
