import React, { useEffect, useMemo, useRef } from 'react';
import { useDispatch } from 'react-redux';
import EditorialSneakerCard from './EditorialSneakerCard.jsx';
import { openQuickView } from '../../store/slices/uiSlice.js';

/** Continuous editorial sneaker carousel with smooth arrow stepping and touch swipe support. */
export default function SilhouettesCarousel({
  products = [],
  wishlistIds = [],
  addedProductId = null,
  onAddToBag,
  onToggleWishlist,
}) {
  const dispatch = useDispatch();
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const directionRef = useRef(-1);
  const pausedRef = useRef(false);
  const stepRemainingRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, lastX: 0, moved: false });

  const carouselItems = useMemo(() => {
    const featured = products.filter((p) => p.featured);
    const pool = featured.length >= 3 ? featured : products;
    return pool.slice(0, 8);
  }, [products]);

  const wrapOffset = (track) => {
    const half = track.scrollWidth / 2;
    if (half <= 0) return;
    while (offsetRef.current <= -half) offsetRef.current += half;
    while (offsetRef.current > 0) offsetRef.current -= half;
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track || carouselItems.length === 0) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    let rafId = null;
    let lastTime = null;
    const driftSpeed = 42;

    const tick = (now) => {
      if (lastTime !== null) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);

        if (Math.abs(stepRemainingRef.current) > 0.5) {
          const stepChunk = stepRemainingRef.current * Math.min(1, dt * 10);
          offsetRef.current += stepChunk;
          stepRemainingRef.current -= stepChunk;
          wrapOffset(track);
          track.style.transform = `translateX(${offsetRef.current}px)`;
        } else if (!pausedRef.current && !dragRef.current.active) {
          stepRemainingRef.current = 0;
          offsetRef.current += directionRef.current * driftSpeed * dt;
          wrapOffset(track);
          track.style.transform = `translateX(${offsetRef.current}px)`;
        }
      }
      lastTime = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [carouselItems]);

  const handleStep = (delta) => {
    const track = trackRef.current;
    if (!track) return;
    directionRef.current = delta < 0 ? -1 : 1;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      offsetRef.current += delta;
      wrapOffset(track);
      track.style.transform = `translateX(${offsetRef.current}px)`;
      return;
    }

    stepRemainingRef.current += delta;
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active || !trackRef.current) return;
    const dx = e.clientX - dragRef.current.lastX;
    if (Math.abs(e.clientX - dragRef.current.startX) > 6) {
      dragRef.current.moved = true;
    }
    if (!dragRef.current.moved) return;
    dragRef.current.lastX = e.clientX;
    offsetRef.current += dx;
    if (dx !== 0) directionRef.current = dx < 0 ? -1 : 1;
    wrapOffset(trackRef.current);
    trackRef.current.style.transform = `translateX(${offsetRef.current}px)`;
  };

  const endDrag = () => {
    dragRef.current.active = false;
  };

  if (carouselItems.length === 0) return null;

  return (
    <section
      id="silhouettes"
      className="border-b border-light-outline-variant overflow-hidden py-section-sm sm:py-section"
    >
      <div className="relative z-10 w-full">
        <button
          type="button"
          onClick={() => handleStep(-360)}
          aria-label="Flow left"
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-10 h-10 bg-light-surface/95 backdrop-blur-sm text-light-on-surface border border-light-outline-variant shadow-sm rounded-none transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleStep(360)}
          aria-label="Flow right"
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-10 h-10 bg-light-surface/95 backdrop-blur-sm text-light-on-surface border border-light-outline-variant shadow-sm rounded-none transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_forward
          </span>
        </button>

        <div
          className="overflow-hidden touch-pan-y select-none"
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
            endDrag();
          }}
          onFocus={() => {
            pausedRef.current = true;
          }}
          onBlur={() => {
            pausedRef.current = false;
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div ref={trackRef} className="flex items-stretch w-max will-change-transform">
            <div className="flex gap-gutter-md sm:gap-gutter-lg pr-gutter-md sm:pr-gutter-lg shrink-0 items-stretch">
              {carouselItems.map((product) => (
                <EditorialSneakerCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(String(product.id))}
                  isAdded={addedProductId === product.id}
                  onAddToBag={onAddToBag}
                  onToggleWishlist={onToggleWishlist}
                  onQuickView={(id) => dispatch(openQuickView(id))}
                  className="w-60 sm:w-80 md:w-96 shrink-0"
                />
              ))}
            </div>

            <div
              className="flex gap-gutter-md sm:gap-gutter-lg pr-gutter-md sm:pr-gutter-lg shrink-0 items-stretch"
              aria-hidden="true"
            >
              {carouselItems.map((product) => (
                <EditorialSneakerCard
                  key={`dup-${product.id}`}
                  product={product}
                  isWishlisted={wishlistIds.includes(String(product.id))}
                  isAdded={addedProductId === product.id}
                  onAddToBag={onAddToBag}
                  onToggleWishlist={onToggleWishlist}
                  onQuickView={(id) => dispatch(openQuickView(id))}
                  duplicate
                  className="w-60 sm:w-80 md:w-96 shrink-0"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
