import React from 'react';
import { Link } from 'react-router-dom';
import SneakerImage from '../SneakerImage.jsx';
import { formatINR } from '../../utils/formatters.js';
import {
  getCutoutImage,
  getOriginalPrice,
  getPrimaryImage,
  getSellingPrice,
} from '../../utils/productHelpers.js';

const FALLBACK_SPOTLIGHT_PRODUCT = {
  id: 2,
  name: 'Nike Air Max 90',
  brand: 'Nike',
  category: 'Lifestyle',
  price: 11495,
  discountPrice: 9771,
  images: ['/images/nike-air-max-90.jpg'],
};

/** Glassmorphic hero spotlight card displaying the Air Motion 01 featured drop without obscuring hero subjects. */
export default function HeroSpotlightCard({ products = [] }) {
  const product =
    products.find((p) => String(p.id) === '2') ||
    products.find((p) => p.featured) ||
    FALLBACK_SPOTLIGHT_PRODUCT;

  const sellingPrice = getSellingPrice(product);
  const mrp = getOriginalPrice(product);

  return (
    <aside
      aria-label="Featured drop spotlight"
      className="hidden lg:block absolute right-5 xl:right-8 2xl:right-12 top-[26%] xl:top-[24%] z-20 w-[198px] xl:w-[236px] 2xl:w-[260px] origin-right scale-90"
    >
      {/* Rotating circular NEW SEASON stamp badge */}
      <div
        aria-hidden="true"
        className="absolute -top-7 -right-4 z-30 w-16 h-16 rounded-full bg-[#541C2A]/95 border border-[#F3EBDD]/45 shadow-[0_10px_24px_rgba(18,8,10,0.45)] flex items-center justify-center pointer-events-none select-none"
      >
        <svg viewBox="0 0 100 100" className="w-full h-full spotlight-badge-spin">
          <defs>
            <path
              id="new-season-circle"
              d="M 50, 50 m -34, 0 a 34,34 0 1,1 68,0 a 34,34 0 1,1 -68,0"
            />
          </defs>
          <text
            fill="#F3EBDD"
            fontSize="10.2"
            fontWeight="700"
            letterSpacing="1.65"
            className="font-label uppercase"
          >
            <textPath href="#new-season-circle" startOffset="0%">
              NEW SEASON • NEW SEASON •
            </textPath>
          </text>
        </svg>
        <span className="absolute w-2 h-2 rounded-full bg-[#F3EBDD]" />
      </div>

      {/* Floating glass card */}
      <div className="group relative bg-[#251B1D]/55 backdrop-blur-md border border-[#F3EBDD]/25 rounded-none p-4 xl:p-5 shadow-[0_24px_48px_rgba(18,8,10,0.48),0_0_38px_rgba(84,28,42,0.45)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:bg-[#251B1D]/68 hover:border-[#F3EBDD]/55 hover:shadow-[0_30px_54px_rgba(18,8,10,0.58),0_0_46px_rgba(84,28,42,0.62)]">
        {/* Subtle burgundy ambient card glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(84,28,42,0.58) 0%, rgba(243,235,221,0.06) 45%, transparent 75%)',
          }}
        />

        <div className="relative z-10 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 bg-[#541C2A] border border-[#F3EBDD]/30 px-2 py-0.5 font-label text-[10px] tracking-[0.18em] uppercase text-[#F3EBDD]">
              FEATURED DROP
            </span>
          </div>

          {/* Isolated sneaker stage with float + hover rotation */}
          <Link
            to={`/product/${product.id}`}
            aria-label="Explore Air Motion 01"
            className="relative aspect-[5/4] flex items-center justify-center my-1"
          >
            <div
              aria-hidden="true"
              className="absolute bottom-2 inset-x-6 h-3 rounded-full blur-md"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(15,6,8,0.65) 0%, rgba(84,28,42,0.28) 60%, transparent 85%)',
              }}
            />
            <div className="w-full h-full spotlight-float">
              <SneakerImage
                src={getCutoutImage(product)}
                fallbackSrc={getPrimaryImage(product)}
                alt="Air Motion 01 Sneaker"
                brand={product.brand}
                category={product.category}
                className="w-full h-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] group-hover:-rotate-6 group-hover:scale-105"
                style={{
                  filter: 'drop-shadow(0 16px 18px rgba(15, 6, 8, 0.58))',
                }}
              />
            </div>
          </Link>

          <div className="flex flex-col gap-1.5 pt-2 border-t border-[#F3EBDD]/20">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-headline text-[20px] xl:text-[23px] leading-none tracking-wide uppercase text-[#F3EBDD]">
                AIR MOTION 01
              </h2>
            </div>

            <div className="flex items-baseline justify-between gap-2 pt-0.5">
              <div className="flex items-baseline gap-1.5">
                <span className="font-label text-label-md font-bold text-[#F3EBDD] tabular-nums">
                  {formatINR(sellingPrice)}
                </span>
                {mrp > sellingPrice && (
                  <span className="font-label text-[10px] text-[#F3EBDD]/55 line-through tabular-nums">
                    {formatINR(mrp)}
                  </span>
                )}
              </div>

              <Link
                to={`/product/${product.id}`}
                className="inline-flex items-center gap-1 font-label text-[10px] xl:text-[11px] uppercase tracking-[0.12em] text-[#F3EBDD] border-b border-[#F3EBDD]/40 pb-0.5 transition-colors group-hover:border-[#F3EBDD] hover:text-white shrink-0"
              >
                <span>EXPLORE NOW</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
