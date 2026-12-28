import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { applyPresetFilter } from '../../store/slices/catalogSlice.js';

export default function HeroSection({ onShopNow }) {
  const dispatch = useDispatch();
  const wideScreen = useMemo(() => window.matchMedia('(min-width: 768px)'), []);
  const [isWide, setIsWide] = useState(wideScreen.matches);
  const videoSrc = isWide ? '/SNEAKERX_Landscape.mp4' : '/SNEAKERX_Mobile.mp4';

  useEffect(() => {
    const updateWidth = (event) => setIsWide(event.matches);
    wideScreen.addEventListener('change', updateWidth);
    return () => wideScreen.removeEventListener('change', updateWidth);
  }, [wideScreen]);

  const [showVideo, setShowVideo] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  return (
    <section className="relative grid grid-cols-1 overflow-hidden border-b border-light-outline-variant bg-[#541C2A]">
      <div
        className="relative col-start-1 row-start-1 w-full aspect-[9/16] md:aspect-video max-h-[calc(100svh-66px)] sm:max-h-[calc(100svh-82px)] z-0 pointer-events-none select-none overflow-hidden shrink-0"
        aria-hidden="true"
      >
        <img
          src="/images/hero-campaign-puma.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        {showVideo && (
          <video
            key={videoSrc}
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            onError={() => setShowVideo(false)}
            className="absolute inset-0 w-full h-full object-cover object-center md:object-top"
          />
        )}
      </div>

      <div className="col-start-1 row-start-1 self-end justify-self-end z-30 flex gap-2 sm:gap-4 p-3 sm:p-6 lg:px-8">
        <a
          href="#silhouettes"
          onClick={(e) => {
            e.preventDefault();
            onShopNow?.();
          }}
          className="inline-flex items-center justify-center gap-gutter-sm bg-[#F3EBDD] text-[#251B1D] h-10 sm:h-12 xl:h-16 px-2 sm:px-6 xl:px-9 rounded-none border border-[#F3EBDD] font-body text-xs sm:text-label-lg lg:text-[16px] font-semibold transition-colors duration-state-change ease-state-change hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3EBDD]"
        >
          <span>Shop now</span>
          <span className="material-symbols-outlined text-title-md lg:text-title-lg" aria-hidden="true">
            arrow_forward
          </span>
        </a>

        <Link
          to="/shop"
          onClick={() => dispatch(applyPresetFilter({}))}
          className="inline-flex items-center justify-center bg-[#251B1D]/65 text-[#F3EBDD] h-10 sm:h-12 xl:h-16 px-2 sm:px-6 xl:px-9 rounded-none border border-[#F3EBDD]/80 font-body text-xs sm:text-label-lg lg:text-[16px] transition-colors duration-state-change ease-state-change hover:bg-[#541C2A]/85 hover:border-[#F3EBDD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3EBDD]"
        >
          <span>Explore collection</span>
        </Link>
      </div>
    </section>
  );
}
