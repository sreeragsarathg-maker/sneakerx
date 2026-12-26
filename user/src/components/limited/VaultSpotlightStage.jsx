import React from 'react';
import { Link } from 'react-router-dom';
import SneakerImage from '../SneakerImage.jsx';
import { formatINR } from '../../utils/formatters.js';
import {
  getCutoutImage,
  getDiscountPercent,
  getOriginalPrice,
  getPrimaryImage,
  getSellingPrice,
  isSizeAvailable,
} from '../../utils/productHelpers.js';
import { getVaultMetadata } from './vaultData.js';

/** Interactive dark spotlight stage showcasing the currently selected Limited Edition drop and switcher rail. */
export default function VaultSpotlightStage({
  vaultProducts = [],
  activeIndex = 0,
  onSelectIndex,
  selectedSize,
  onSelectSize,
  isWishlisted = false,
  isAdded = false,
  onClaimPair,
  onToggleWishlist,
}) {
  const product = vaultProducts[activeIndex] || vaultProducts[0];
  if (!product) return null;

  const meta = getVaultMetadata(product, activeIndex);
  const sellingPrice = getSellingPrice(product);
  const originalPrice = getOriginalPrice(product);
  const discountPct = getDiscountPercent(product);
  const sizes = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : [6, 7, 8, 9, 10, 11];
  const cutoutSrc = getCutoutImage(product);
  const primarySrc = getPrimaryImage(product);
  const sizeReady = isSizeAvailable(product, selectedSize);

  return (
    <div className="relative rounded-none border border-[#F3EBDD]/15 bg-[#21171A]/90 vault-grid-pattern overflow-hidden">
      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Collector Spec & Claim Controls */}
        <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-[#F3EBDD]/15 bg-gradient-to-br from-[#251B1D]/95 via-[#1C1316]/95 to-[#2A151B]/95">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 bg-[#541C2A] border border-[#F3EBDD]/30 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F3EBDD]">
                EDITION {meta.editionNumber} / {String(vaultProducts.length).padStart(2, '0')}
              </span>
              <span className="inline-flex items-center border border-[#F3EBDD]/20 bg-[#160F11]/80 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F3EBDD]/85">
                {meta.code} · {meta.serial}
              </span>
              {discountPct > 0 && (
                <span className="inline-flex items-center border border-[#F3EBDD]/35 bg-[#F3EBDD]/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[#F3EBDD]">
                  -{discountPct}% VAULT PRICE
                </span>
              )}
            </div>

            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#D6CBBB]">
                {product.brand} · {product.category} · {meta.releaseWindow}
              </p>
              <h2 className="font-headline text-[clamp(28px,9vw,40px)] leading-[0.98] sm:text-[52px] lg:text-[60px] uppercase tracking-[-0.015em] text-[#F3EBDD] mt-2">
                {product.name}
              </h2>
            </div>

            <p className="font-body text-body-md sm:text-body-lg text-[#D6CBBB] max-w-xl leading-relaxed">
              {meta.materialNote}
            </p>

            {/* Price & Scarcity Allocation Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-[#F3EBDD]/15 items-end">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D6CBBB]/80 block">
                  Vault Allocation Price
                </span>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="font-headline text-3xl sm:text-4xl text-[#F3EBDD] tabular-nums tracking-wide">
                    {formatINR(sellingPrice)}
                  </span>
                  {originalPrice > sellingPrice && (
                    <span className="font-mono text-sm text-[#D6CBBB]/55 line-through tabular-nums">
                      {formatINR(originalPrice)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
                  <span className={meta.isLowStock ? 'text-[#F6C48C]' : 'text-[#D6CBBB]'}>
                    {meta.stock > 0
                      ? meta.isLowStock
                        ? `Low Allocation · ${meta.stock} Pairs`
                        : `${meta.stock} Pairs Remaining`
                      : 'Vault Depleted'}
                  </span>
                  <span className="text-[#F3EBDD]/70 tabular-nums">{meta.fillPercent}%</span>
                </div>
                <div className="h-1.5 w-full bg-[#F3EBDD]/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#541C2A] via-[#9E3852] to-[#F3EBDD] transition-all duration-500"
                    style={{ width: `${meta.fillPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Interactive UK/IND Size Selector */}
            <div className="flex flex-col gap-2.5 pt-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D6CBBB]">
                  Select UK / IND Size
                </span>
                <span className="font-mono text-[11px] uppercase text-[#F3EBDD]/75">
                  Selected: UK {selectedSize}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {sizes.map((sz) => {
                  const available = isSizeAvailable(product, sz);
                  const active = Number(selectedSize) === Number(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={!available}
                      onClick={() => onSelectSize(sz)}
                      className={`min-h-[44px] py-2 font-mono text-xs uppercase tabular-nums border transition-colors ${
                        active
                          ? 'bg-[#F3EBDD] text-[#251B1D] border-[#F3EBDD] font-bold'
                          : available
                          ? 'bg-[#160F11]/70 text-[#F3EBDD] border-[#F3EBDD]/20 hover:border-[#F3EBDD]/70 hover:bg-[#541C2A]/45'
                          : 'bg-[#160F11]/35 text-[#F3EBDD]/25 border-[#F3EBDD]/10 cursor-not-allowed line-through'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary Action Row */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={!sizeReady}
              onClick={() => onClaimPair(product, selectedSize)}
              className="w-full sm:w-auto sm:flex-1 min-w-0 min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#F3EBDD] text-[#251B1D] px-5 py-3.5 font-body text-sm font-semibold uppercase tracking-[0.1em] border border-[#F3EBDD] hover:bg-white transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>
                {isAdded
                  ? 'Claimed to Bag ✓'
                  : sizeReady
                  ? `Claim Pair · UK ${selectedSize}`
                  : 'Select Available Size'}
              </span>
              {!isAdded && (
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  shopping_bag
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product, selectedSize)}
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              className={`inline-flex items-center justify-center gap-2 px-5 py-4 border font-mono text-xs uppercase tracking-wider transition-colors ${
                isWishlisted
                  ? 'bg-[#541C2A] border-[#F3EBDD]/60 text-[#F3EBDD]'
                  : 'bg-[#160F11]/75 border-[#F3EBDD]/25 text-[#F3EBDD] hover:border-[#F3EBDD]'
              }`}
            >
              <span
                className="material-symbols-outlined text-[18px]"
                style={{ fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" }}
                aria-hidden="true"
              >
                favorite
              </span>
              <span className="hidden sm:inline">{isWishlisted ? 'Saved' : 'Save'}</span>
            </button>

            <Link
              to={`/product/${product.id}`}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-4 border border-[#F3EBDD]/25 bg-transparent text-[#F3EBDD] font-mono text-xs uppercase tracking-[0.14em] hover:border-[#F3EBDD] hover:bg-[#541C2A]/35 transition-colors"
            >
              <span>Details</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Right Floating Sneaker Showcase Podium */}
        <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[430px] flex items-center justify-center p-8 sm:p-12 overflow-hidden bg-[#180E11]">
          <div className="vault-crimson-glow absolute inset-0 pointer-events-none" aria-hidden="true" />

          {/* Architectural crosshair & giant watermark edition numeral */}
          <div
            aria-hidden="true"
            className="absolute inset-6 border border-[#F3EBDD]/[0.08] pointer-events-none flex items-center justify-center overflow-hidden"
          >
            <span className="font-headline text-[180px] sm:text-[240px] leading-none text-[#F3EBDD]/[0.04] select-none tracking-tighter">
              {meta.editionNumber}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="absolute top-8 left-8 font-mono text-[10px] uppercase tracking-[0.26em] text-[#F3EBDD]/45"
          >
            SX VAULT // SPECIMEN {meta.editionNumber}
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:inline-block absolute bottom-8 right-8 font-mono text-[10px] uppercase tracking-[0.24em] text-[#F3EBDD]/45"
          >
            SERIAL VERIFIED · {meta.serial}
          </span>

          <div
            key={product.id}
            className="relative z-10 w-full max-w-[460px] aspect-[5/4] flex items-center justify-center vault-stage-enter"
          >
            <div className="w-full h-full spotlight-float">
              <SneakerImage
                src={cutoutSrc}
                fallbackSrc={primarySrc}
                alt={product.name}
                brand={product.brand}
                category={product.category}
                className="w-full h-full object-contain vault-shoe-shadow"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Vault Drop Switcher Rail */}
      <div className="border-t border-[#F3EBDD]/15 bg-[#150D10] p-3 sm:p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {vaultProducts.map((item, idx) => {
            const selected = idx === activeIndex;
            const itemMeta = getVaultMetadata(item, idx);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`group text-left p-2 sm:p-2.5 border transition-all flex items-center gap-2 sm:gap-3 min-w-0 ${
                  selected
                    ? 'bg-[#541C2A]/65 border-[#F3EBDD] shadow-[0_0_24px_rgba(84,28,42,0.55)]'
                    : 'bg-[#21171A]/70 border-[#F3EBDD]/15 hover:border-[#F3EBDD]/50 hover:bg-[#2A1C20]'
                }`}
              >
                <div className="w-10 h-9 sm:w-12 sm:h-10 shrink-0 flex items-center justify-center bg-[#160F11]/70 border border-[#F3EBDD]/10 p-1">
                  <SneakerImage
                    src={getCutoutImage(item)}
                    fallbackSrc={getPrimaryImage(item)}
                    alt=""
                    compact
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
                <div className="min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D6CBBB] block">
                    {itemMeta.editionNumber} · {item.brand}
                  </span>
                  <span className="font-title text-xs text-[#F3EBDD] truncate block">
                    {item.name}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
