import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import HeroSpotlightCard from './HeroSpotlightCard.jsx';
import { applyPresetFilter } from '../../store/slices/catalogSlice.js';
import { formatINR } from '../../utils/formatters.js';
import { getPrimaryImage, getSellingPrice } from '../../utils/productHelpers.js';

const CAMPAIGN_SLIDES = [
  {
    id: 'campaign-puma',
    brand: 'Puma',
    bgSrc: '/images/hero-campaign-puma.jpg',
    bgPositionClass: 'object-[58%_52%] sm:object-[56%_52%] lg:object-[center_52%]',
    preferredIds: [35, 31],
    fallbackProduct: {
      id: 35,
      name: 'Puma Slipstream',
      brand: 'Puma',
      category: 'Lifestyle',
      price: 8999,
      discountPrice: 7649,
      images: ['/images/puma-slipstream.jpg'],
    },
  },
  {
    id: 'campaign-adidas',
    brand: 'Adidas',
    bgSrc: '/images/hero-campaign-adidas.jpg',
    bgPositionClass: 'object-[58%_52%] sm:object-[56%_52%] lg:object-[center_52%]',
    preferredIds: [17, 16],
    fallbackProduct: {
      id: 17,
      name: 'Adidas Superstar',
      brand: 'Adidas',
      category: 'Lifestyle',
      price: 8999,
      discountPrice: 7649,
      images: ['/images/adidas-superstar.jpg'],
    },
  },
  {
    id: 'campaign-nike',
    brand: 'Nike',
    bgSrc: '/images/hero-campaign-nike.jpg',
    bgPositionClass: 'object-[58%_25%] sm:object-[56%_15%] lg:object-center',
    preferredIds: [4, 3, 1],
    fallbackProduct: {
      id: 4,
      name: 'Nike Air Jordan 1 Retro High',
      brand: 'Nike',
      category: 'Basketball',
      price: 16995,
      discountPrice: 14446,
      images: ['/images/nike-air-jordan-1-retro-high.jpg'],
    },
  },
];

/** Full-bleed hero cycling 3 brand campaigns every 2 seconds behind the editorial left copy. */
export default function HeroSection({ products = [], onShopNow }) {
  const dispatch = useDispatch();
  const [activeSlide, setActiveSlide] = useState(0);

  const syncedSlides = useMemo(() => {
    return CAMPAIGN_SLIDES.map((campaign) => {
      const preferred = campaign.preferredIds
        .map((id) => products.find((p) => String(p.id) === String(id)))
        .find(Boolean);
      const byBrand = products.find(
        (p) => p.brand?.toLowerCase() === campaign.brand.toLowerCase() && getPrimaryImage(p)
      );
      return {
        ...campaign,
        product: preferred || byBrand || campaign.fallbackProduct,
      };
    });
  }, [products]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    if (syncedSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % syncedSlides.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [syncedSlides.length]);

  const currentSlide = syncedSlides[activeSlide] || syncedSlides[0];
  const currentProduct = currentSlide?.product;

  return (
    <section className="relative w-full md:min-h-[max(calc(100svh-81px),69vw)] overflow-hidden border-b border-light-outline-variant bg-[#541C2A] flex flex-col md:flex-row md:items-start">
      {/* 3 Rotating Full-Bleed Brand Campaign Backgrounds changing every 2 seconds (clean top stage on mobile, full-bleed on desktop) */}
      <div
        className="relative w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-auto md:absolute md:inset-0 z-0 pointer-events-none select-none overflow-hidden shrink-0"
        aria-hidden="true"
      >
        {syncedSlides.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.bgSrc}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover object-center ${slide.bgPositionClass} transition-opacity duration-[650ms] ease-out ${
              idx === activeSlide ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        {/* Soft bottom feather blending mobile image stage into lower writing section */}
        <div className="md:hidden absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#3A131E] to-transparent" />
      </div>

      {/* Desktop Burgundy-Espresso atmospheric scrim for Warm Ivory typography contrast */}
      <div
        className="hidden md:block hero-campaign-veil absolute inset-0 z-[1] pointer-events-none"
        aria-hidden="true"
      />

      {/* Editorial Writing Section: sits BELOW image on mobile (< 768px), left overlay on Tablet/Desktop (768px+) */}
      <div className="relative z-20 max-w-[1680px] mx-auto w-full px-4 sm:px-gutter-lg lg:px-page-margin pt-6 pb-8 sm:pt-8 sm:pb-10 md:pt-10 lg:pt-12 md:pb-24 bg-gradient-to-b from-[#3A131E] via-[#4C1A28] to-[#251B1D] md:bg-none grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-start">
        <div className="md:col-span-7 lg:col-span-6 md:pl-10 lg:pl-14 flex flex-col gap-4 sm:gap-5 lg:gap-7">
          <h1 className="font-headline text-[clamp(34px,10.5vw,48px)] leading-[0.98] sm:text-[52px] sm:leading-[52px] md:text-[64px] md:leading-[62px] lg:text-[clamp(66px,5.8vw,106px)] lg:leading-[0.95] tracking-[-0.015em] text-[#F3EBDD] uppercase text-balance drop-shadow-[0_4px_18px_rgba(37,27,29,0.55)]">
            &ldquo;WHERE
            <br />
            STYLE MEETS
            <br />
            EVERY STEP&rdquo;
          </h1>

          <p className="font-body text-body-sm min-[375px]:text-body-md sm:text-body-lg lg:text-[19px] lg:leading-[29px] xl:text-[21px] xl:leading-[32px] text-[#F3EBDD]/95 max-w-[460px] lg:max-w-[540px] text-pretty drop-shadow-[0_2px_8px_rgba(37,27,29,0.5)]">
            Engineered for daily urban runners who cross from slick asphalt to park trails without changing pace or footwear.
          </p>

          <div className="flex flex-col min-[420px]:flex-row flex-wrap items-stretch min-[420px]:items-center gap-2.5 sm:gap-gutter-md lg:gap-5 max-w-[280px] min-[420px]:max-w-none">
            <a
              href="#silhouettes"
              onClick={(e) => {
                e.preventDefault();
                onShopNow?.();
              }}
              className="inline-flex items-center justify-center gap-gutter-sm bg-[#F3EBDD] text-[#251B1D] px-5 sm:px-8 lg:px-9 py-3 sm:py-4 lg:py-[18px] rounded-none border border-[#F3EBDD] font-body text-label-lg lg:text-[16px] font-semibold transition-colors duration-state-change ease-state-change hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3EBDD]"
            >
              <span>Shop now</span>
              <span className="material-symbols-outlined text-title-md lg:text-title-lg" aria-hidden="true">
                arrow_forward
              </span>
            </a>

            <Link
              to="/shop"
              onClick={() => dispatch(applyPresetFilter({}))}
              className="inline-flex items-center justify-center bg-[#251B1D]/65 backdrop-blur-sm text-[#F3EBDD] px-5 sm:px-8 lg:px-9 py-3 sm:py-4 lg:py-[18px] rounded-none border border-[#F3EBDD]/80 font-body text-label-lg lg:text-[16px] transition-colors duration-state-change ease-state-change hover:bg-[#541C2A]/85 hover:border-[#F3EBDD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3EBDD]"
            >
              <span>Explore collection</span>
            </Link>
          </div>

          {/* Mobile Live Campaign Tag tucked neatly below CTA buttons */}
          {currentProduct && (
            <Link
              to={`/product/${currentProduct.id}`}
              className="md:hidden self-start mt-1 inline-flex items-center gap-2.5 bg-[#251B1D]/90 border border-[#F3EBDD]/35 px-3.5 py-2 rounded-none text-[#F3EBDD] hover:border-[#F3EBDD] transition-colors max-w-full"
            >
              <span className="font-label text-[10px] uppercase text-[#F3EBDD] font-bold tabular-nums shrink-0">
                {String(activeSlide + 1).padStart(2, '0')} / {String(syncedSlides.length).padStart(2, '0')}
              </span>
              <span className="font-body text-xs font-semibold truncate">
                {currentProduct.name}
              </span>
              <span className="font-label text-[11px] text-[#F3EBDD]/80 tabular-nums shrink-0">
                {formatINR(getSellingPrice(currentProduct))}
              </span>
              <span className="material-symbols-outlined text-[15px] text-[#F3EBDD] shrink-0" aria-hidden="true">
                arrow_outward
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* Floating Glass Spotlight Card on far right side (desktop only to prevent model/headline overlap) */}
      <HeroSpotlightCard products={products} />

      {/* Desktop Live Featured Product Tag linking active campaign sneaker */}
      {currentProduct && (
        <Link
          to={`/product/${currentProduct.id}`}
          className="hidden md:inline-flex absolute bottom-6 right-8 z-20 items-center gap-2.5 bg-[#251B1D]/85 backdrop-blur-md border border-[#F3EBDD]/35 px-3.5 py-2 rounded-none text-[#F3EBDD] hover:border-[#F3EBDD] transition-colors"
        >
          <span className="font-label text-[11px] uppercase text-[#F3EBDD] font-bold tabular-nums shrink-0">
            {String(activeSlide + 1).padStart(2, '0')} / {String(syncedSlides.length).padStart(2, '0')}
          </span>
          <span className="font-body text-body-sm font-semibold">
            {currentProduct.name}
          </span>
          <span className="font-label text-[11px] text-[#F3EBDD]/80 tabular-nums">
            {formatINR(getSellingPrice(currentProduct))}
          </span>
          <span className="material-symbols-outlined text-[15px] text-[#F3EBDD] shrink-0" aria-hidden="true">
            arrow_outward
          </span>
        </Link>
      )}
    </section>
  );
}
