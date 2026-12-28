import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { applyPresetFilter } from '../../store/slices/catalogSlice.js';
import { formatINR } from '../../utils/formatters.js';
import { getPrimaryImage, getSellingPrice } from '../../utils/productHelpers.js';

const CAMPAIGN_SLIDES = [
  {
    id: 'campaign-puma',
    brand: 'Puma',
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


export default function HeroSection({ products = [], onShopNow }) {
  const dispatch = useDispatch();
  const [showVideo, setShowVideo] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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
    <section className="relative grid grid-cols-1 overflow-hidden border-b border-light-outline-variant bg-[#541C2A]">
      <div
        className="relative col-start-1 row-start-1 w-full aspect-video max-h-[calc(100svh-82px)] z-0 pointer-events-none select-none overflow-hidden shrink-0"
        aria-hidden="true"
      >
        <img
          src="/images/hero-campaign-puma.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        {showVideo && (
          <video
            src="/SNEAKERX_Landscape.mp4"
            autoPlay
            muted
            loop
            playsInline
            onError={() => setShowVideo(false)}
            className="absolute inset-0 w-full h-full object-cover object-top"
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

      {/* Mobile Live Campaign Tag tucked neatly below CTA buttons */}
      {currentProduct && (
        <Link
          to={`/product/${currentProduct.id}`}
          className="lg:hidden justify-self-end m-3 inline-flex items-center gap-2.5 bg-[#251B1D]/90 border border-[#F3EBDD]/35 px-3.5 py-2 rounded-none text-[#F3EBDD] hover:border-[#F3EBDD] transition-colors max-w-[calc(100%-1.5rem)]"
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

      {/* Desktop Live Featured Product Tag linking active campaign sneaker */}
      {currentProduct && (
        <Link
          to={`/product/${currentProduct.id}`}
          className="hidden lg:inline-flex absolute bottom-6 left-8 z-20 items-center gap-2.5 bg-[#251B1D]/85 border border-[#F3EBDD]/35 px-3.5 py-2 rounded-none text-[#F3EBDD] hover:border-[#F3EBDD] transition-colors"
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
