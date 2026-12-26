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
} from '../../utils/productHelpers.js';

/** Reusable Stitch editorial sneaker card shared by the homepage carousel and archive grid. */
export default function EditorialSneakerCard({
  product,
  isWishlisted = false,
  isAdded = false,
  onAddToBag,
  onToggleWishlist,
  onQuickView,
  duplicate = false,
  showDiscount = false,
  className = '',
}) {
  const price = getSellingPrice(product);
  const mrp = getOriginalPrice(product);
  const discount = showDiscount ? getDiscountPercent(product) : 0;

  return (
    <article
      className={`bg-light-surface-container-low border border-light-outline-variant rounded-none flex flex-col justify-between min-w-0 ${className}`}
    >
      <div>
        <div className="relative aspect-[4/3] card-ivory-stage overflow-hidden border-b border-light-outline-variant p-2 sm:p-4 group">
          <Link
            to={`/product/${product.id}`}
            tabIndex={duplicate ? -1 : undefined}
            className="block w-full h-full"
          >
            <SneakerImage
              src={getCutoutImage(product)}
              fallbackSrc={getPrimaryImage(product)}
              alt={duplicate ? '' : product.name}
              brand={product.brand}
              category={product.category}
              className="w-full h-full object-contain block card-shoe-shadow transition-transform duration-media-zoom ease-media-zoom group-hover:scale-105"
            />
          </Link>

          {discount > 0 && (
            <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-light-primary text-light-on-primary px-1.5 sm:px-2 py-0.5 font-label text-[10px] sm:text-[11px] uppercase">
              -{discount}%
            </span>
          )}

          <button
            type="button"
            tabIndex={duplicate ? -1 : undefined}
            onClick={() => onToggleWishlist?.(product)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            className={`absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 inline-flex items-center justify-center bg-light-surface border border-light-outline-variant transition-colors hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary ${
              isWishlisted ? 'text-light-primary' : 'text-light-on-surface'
            }`}
          >
            <span
              className="material-symbols-outlined text-[16px]"
              style={{
                fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0",
              }}
              aria-hidden="true"
            >
              favorite
            </span>
          </button>

          <button
            type="button"
            tabIndex={duplicate ? -1 : undefined}
            onClick={() => onQuickView?.(product.id)}
            className="hidden sm:block absolute bottom-3 left-3 right-3 bg-light-surface/95 text-light-on-surface border border-light-outline-variant py-1.5 font-label text-[11px] uppercase opacity-0 translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 hover:bg-light-primary hover:text-light-on-primary"
          >
            Quick View
          </button>
        </div>

        <div className="p-3 sm:p-gutter-lg flex flex-col gap-1.5 sm:gap-gutter-sm">
          <header className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-gutter-md min-w-0">
            <Link
              to={`/product/${product.id}`}
              tabIndex={duplicate ? -1 : undefined}
              className="font-body text-sm sm:text-title-lg font-semibold sm:font-normal text-light-on-surface hover:text-light-primary transition-colors truncate"
            >
              {product.name}
            </Link>
            <div className="flex items-baseline gap-1.5 shrink-0">
              <span className="font-label text-xs sm:text-label-md text-light-on-surface tabular-nums font-bold">
                {formatINR(price)}
              </span>
              {showDiscount && mrp > price && (
                <span className="font-label text-[10px] sm:text-[11px] text-light-on-surface-variant line-through tabular-nums">
                  {formatINR(mrp)}
                </span>
              )}
            </div>
          </header>
          <p className="hidden sm:block font-body text-body-md text-light-on-surface-variant text-pretty line-clamp-2">
            {product.description}
          </p>
        </div>
      </div>

      <footer className="px-3 py-2.5 sm:px-gutter-lg sm:py-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-2 sm:gap-gutter-md">
        <span className="font-label text-[10px] sm:text-label-sm text-light-on-surface-variant uppercase truncate">
          {product.brand}
          <span className="hidden sm:inline"> · {product.category}</span>
        </span>
        <button
          type="button"
          tabIndex={duplicate ? -1 : undefined}
          onClick={() => onAddToBag?.(product)}
          className="font-body text-xs sm:text-label-lg font-semibold sm:font-normal text-light-primary hover:underline shrink-0 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          {isAdded ? 'Added ✓' : 'Add to Bag'}
        </button>
      </footer>
    </article>
  );
}
