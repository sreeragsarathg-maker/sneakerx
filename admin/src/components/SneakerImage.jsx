import React, { useEffect, useState } from 'react';

/** Displays sneaker artwork with optional fallback image and Crimson/Espresso vector placeholder. */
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
    const initial = src || fallbackSrc || '';
    setActiveSrc(initial);
    setFailed(!initial);
  }, [src, fallbackSrc]);

  const handleImgError = () => {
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
        onError={handleImgError}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`${className} flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#251B1D] via-[#1B1215] to-[#160F11] select-none`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 60% 35%, rgba(84,28,42,0.48), transparent 62%)',
        }}
      />
      <svg
        viewBox="0 0 180 96"
        className={`${compact ? 'w-4/5 h-4/5' : 'w-3/5 h-3/5'} relative z-10 text-[#F3EBDD]/85`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M20 62C20 55 24 44 33 38L52 24C56 21 62 22 66 26C73 34 84 36 96 31L109 25C114 23 120 26 123 32L133 48C144 51 160 54 162 63C164 70 157 74 148 74H28C22 74 20 69 20 62Z"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinejoin="round"
          fill="rgba(84,28,42,0.38)"
        />
        <path
          d="M21 66H160"
          stroke="rgba(214,203,187,0.72)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <div className="relative z-10 mt-1 px-2 text-center">
          <p className="font-mono text-[9px] uppercase tracking-widest text-[#D6CBBB]/70">
            {brand} {category ? `· ${category}` : ''}
          </p>
          <p className="font-title text-[11px] text-[#F3EBDD]/85 truncate max-w-[160px]">
            {alt}
          </p>
        </div>
      )}
    </div>
  );
}
