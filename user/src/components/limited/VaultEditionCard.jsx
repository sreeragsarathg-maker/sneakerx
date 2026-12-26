import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SneakerImage from '../SneakerImage.jsx';
import { formatINR } from '../../utils/formatters.js';
import {
  getCutoutImage,
  getDefaultSize,
  getDiscountPercent,
  getOriginalPrice,
  getPrimaryImage,
  getSellingPrice,
  isSizeAvailable,
} from '../../utils/productHelpers.js';
import { getVaultMetadata } from './vaultData.js';

/** Numbered collector edition card styled exclusively for the Dark Vault showcase. */
export default function VaultEditionCard({
  product,
  index,
  totalCount,
  isFocused = false,
  isWishlisted = false,
  isAdded = false,
  onFocusStage,
  onClaimPair,
  onToggleWishlist,
  onQuickView,
}) {
  const [selectedSize, setSelectedSize] = useState(() => getDefaultSize(product));

  const meta = getVaultMetadata(product, index);
  const sellingPrice = getSellingPrice(product);
  const originalPrice = getOriginalPrice(product);
  const discountPct = getDiscountPercent(product);
  const sizes = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : [6, 7, 8, 9, 10, 11];
  const cutoutSrc = getCutoutImage(product);
  const primarySrc = getPrimaryImage(product);
  const sizeReady = isSizeAvailable(product, selectedSize);

  return (
    <article
      className={`group flex flex-col justify-between border transition-all duration-300 bg-[#21171A]/90 ${
        isFocused
          ? 'border-[#F3EBDD]/75 shadow-[0_20px_44px_rgba(12,6,8,0.65),0_0_28px_rgba(84,28,42,0.45)]'
          : 'border-[#F3EBDD]/15 hover:border-[#F3EBDD]/50 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(12,6,8,0.55)]'
      }`}
    >
      {/* Top Serial Header */}
      <div>
        <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-b border-[#F3EBDD]/10 bg-[#191114]/90">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#F3EBDD]">
              NO. {meta.editionNumber} / {String(totalCount).padStart(2, '0')}
            </span>
            <span className="text-[#F3EBDD]/30" aria-hidden="true">
              |
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D6CBBB]">
              {meta.code}
            </span>
          </div>

          <span
            className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider border ${
              meta.isLowStock
                ? 'bg-[#541C2A]/75 border-[#F6C48C]/40 text-[#F6C48C]'
                : 'bg-[#160F11]/80 border-[#F3EBDD]/20 text-[#D6CBBB]'
            }`}
          >
            {meta.stock > 0 ? `${meta.stock} LEFT` : 'SOLD OUT'}
          </span>
        </div>

        {/* Dark Burgundy Floating Cutout Stage */}
        <div className="relative aspect-[5/4] overflow-hidden bg-gradient-to-b from-[#2B151B] via-[#1C1215] to-[#171012] border-b border-[#F3EBDD]/10 p-6 flex items-center justify-center">
          <div className="vault-crimson-glow absolute inset-0 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity" />
          <span
            aria-hidden="true"
            className="font-headline text-[120px] leading-none text-[#F3EBDD]/[0.045] select-none pointer-events-none absolute"
          >
            {meta.editionNumber}
          </span>

          <Link
            to={`/product/${product.id}`}
            className="relative z-10 w-full h-full flex items-center justify-center"
            aria-label={`Inspect ${product.name}`}
          >
            <SneakerImage
              src={cutoutSrc}
              fallbackSrc={primarySrc}
              alt={product.name}
              brand={product.brand}
              category={product.category}
              className="w-full h-full object-contain vault-shoe-shadow transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] group-hover:-rotate-6 group-hover:scale-105"
            />
          </Link>

          {/* Top-right Quick Actions */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onFocusStage(index)}
              title="Preview on Spotlight Stage"
              aria-label={`Preview ${product.name} on Spotlight Stage`}
              className={`inline-flex items-center justify-center w-8 h-8 border transition-colors ${
                isFocused
                  ? 'bg-[#F3EBDD] text-[#251B1D] border-[#F3EBDD]'
                  : 'bg-[#160F11]/85 text-[#F3EBDD] border-[#F3EBDD]/20 hover:border-[#F3EBDD]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                center_focus_strong
              </span>
            </button>
            <button
              type="button"
              onClick={() => onQuickView(product.id)}
              title="Quick View"
              aria-label={`Quick view ${product.name}`}
              className="inline-flex items-center justify-center w-8 h-8 bg-[#160F11]/85 text-[#F3EBDD] border border-[#F3EBDD]/20 hover:border-[#F3EBDD] transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                visibility
              </span>
            </button>
            <button
              type="button"
              onClick={() => onToggleWishlist(product, selectedSize)}
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              className={`inline-flex items-center justify-center w-8 h-8 border transition-colors ${
                isWishlisted
                  ? 'bg-[#541C2A] text-[#F3EBDD] border-[#F3EBDD]/60'
                  : 'bg-[#160F11]/85 text-[#F3EBDD] border-[#F3EBDD]/20 hover:border-[#F3EBDD]'
              }`}
            >
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" }}
                aria-hidden="true"
              >
                favorite
              </span>
            </button>
          </div>

          {discountPct > 0 && (
            <span className="absolute bottom-3 left-4 z-20 px-2 py-0.5 bg-[#541C2A] border border-[#F3EBDD]/30 font-mono text-[10px] uppercase tracking-wider text-[#F3EBDD]">
              SAVE {discountPct}%
            </span>
          )}
        </div>
      </div>

      {/* Body & Allocation Bar */}
      <div className="p-5 flex flex-col gap-4 flex-1 justify-between">
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D6CBBB]">
                {product.brand} · {product.category}
              </p>
              <Link
                to={`/product/${product.id}`}
                className="font-headline text-2xl uppercase tracking-wide text-[#F3EBDD] hover:text-white transition-colors block truncate mt-0.5"
              >
                {product.name}
              </Link>
            </div>
            <div className="text-right shrink-0">
              <span className="font-headline text-2xl text-[#F3EBDD] tabular-nums block">
                {formatINR(sellingPrice)}
              </span>
              {originalPrice > sellingPrice && (
                <span className="font-mono text-xs text-[#D6CBBB]/50 line-through tabular-nums block">
                  {formatINR(originalPrice)}
                </span>
              )}
            </div>
          </div>

          <p className="font-body text-body-sm text-[#D6CBBB]/90 line-clamp-2">
            {meta.materialNote}
          </p>

          {/* Thin Scarcity Bar */}
          <div className="h-1 w-full bg-[#F3EBDD]/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#541C2A] to-[#F3EBDD]/85"
              style={{ width: `${meta.fillPercent}%` }}
            />
          </div>
        </div>

        {/* Inline Size Strip & Claim Controls */}
        <div className="flex flex-col gap-3 pt-2 border-t border-[#F3EBDD]/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D6CBBB]">
              UK SIZE
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {sizes.map((sz) => {
                const available = isSizeAvailable(product, sz);
                const active = Number(selectedSize) === Number(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={!available}
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[32px] h-8 px-1 font-mono text-[11px] tabular-nums border transition-colors ${
                      active
                        ? 'bg-[#F3EBDD] text-[#251B1D] border-[#F3EBDD] font-bold'
                        : available
                        ? 'bg-[#160F11]/70 text-[#F3EBDD]/85 border-[#F3EBDD]/20 hover:border-[#F3EBDD]/60'
                        : 'bg-transparent text-[#F3EBDD]/25 border-[#F3EBDD]/10 cursor-not-allowed line-through'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 min-[340px]:grid-cols-5 gap-2">
            <button
              type="button"
              disabled={!sizeReady}
              onClick={() => onClaimPair(product, selectedSize)}
              className="min-[340px]:col-span-3 min-h-[40px] py-2.5 px-3 bg-[#F3EBDD] text-[#251B1D] font-mono text-[11px] font-bold uppercase tracking-[0.12em] border border-[#F3EBDD] hover:bg-white transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {isAdded ? 'Added ✓' : `Add UK ${selectedSize}`}
            </button>
            <Link
              to={`/product/${product.id}`}
              className="min-[340px]:col-span-2 min-h-[40px] py-2.5 px-3 inline-flex items-center justify-center gap-1 border border-[#F3EBDD]/25 text-[#F3EBDD] font-mono text-[11px] uppercase tracking-[0.12em] hover:border-[#F3EBDD] hover:bg-[#541C2A]/40 transition-colors"
            >
              <span>Inspect</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
