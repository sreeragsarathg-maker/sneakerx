import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import SneakerImage from './SneakerImage.jsx';
import { selectWishlistIds, toggleWishlistItem } from '../store/slices/wishlistSlice.js';
import { openQuickView, showToast } from '../store/slices/uiSlice.js';
import { logUserActivity, selectUser } from '../store/slices/userSlice.js';
import { formatINR } from '../utils/formatters.js';
import {
  getDiscountPercent,
  getOriginalPrice,
  getPrimaryImage,
  getSellingPrice,
  getTotalStock,
} from '../utils/productHelpers.js';

export default function ProductCard({ product, showQuickView = true, showReviewCount = true }) {
  const dispatch = useDispatch();
  const wishlistIds = useSelector(selectWishlistIds);
  const { profile } = useSelector(selectUser);
  const isWishlisted = wishlistIds.includes(String(product.id));

  const sellingPrice = getSellingPrice(product);
  const originalPrice = getOriginalPrice(product);
  const discountPct = getDiscountPercent(product);
  const totalStock = getTotalStock(product);

  const badgeLabel =
    product.badge ||
    (product.featured ? 'FEATURED' : discountPct > 0 ? `${discountPct}% OFF` : null);
  const badgeIsAccent = !product.featured && discountPct > 0;

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await dispatch(
        toggleWishlistItem({
          productId: product.id,
          size: product.sizes?.[2] || 8,
          colorway: product.colorways?.[0]?.name || 'Standard',
        })
      ).unwrap();
      dispatch(
        logUserActivity({
          type: isWishlisted ? 'wishlist_remove' : 'wishlist_add',
          userName: profile.name,
          userEmail: profile.email,
          productId: product.id,
          productName: product.name,
          detail: isWishlisted
            ? `Removed ${product.name} from wishlist`
            : `Saved ${product.name} to wishlist`,
        })
      );
      dispatch(
        showToast(
          isWishlisted
            ? `Removed ${product.name} from wishlist`
            : `Saved ${product.name} to wishlist`
        )
      );
    } catch {
      dispatch(showToast('Could not update wishlist'));
    }
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(openQuickView(product.id));
  };

  return (
    <article className="group h-full flex flex-col rounded-none bg-light-surface-container-low border border-light-outline-variant overflow-hidden min-w-0 transition-shadow duration-card-hover ease-card-hover hover:shadow-md">
      <div className="relative aspect-[4/3] bg-white border-b border-light-outline-variant overflow-hidden p-2 sm:p-4">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <SneakerImage
            src={getPrimaryImage(product)}
            alt={product.name}
            brand={product.brand}
            category={product.category}
            className="w-full h-full object-contain transition-transform duration-media-zoom ease-media-zoom group-hover:scale-105"
          />
        </Link>

        {badgeLabel && (
          <span
            className={`absolute top-2 left-2 sm:top-3 sm:left-3 inline-flex items-center rounded-none px-1.5 py-0.5 sm:px-gutter-sm sm:py-gutter-xs font-mono text-[9px] sm:text-[11px] uppercase tracking-wider z-20 ${
              badgeIsAccent ? 'bg-light-primary text-light-on-primary' : 'bg-light-on-surface text-light-surface'
            }`}
          >
            {badgeLabel}
          </span>
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute top-2 right-2 sm:top-3 sm:right-3 z-20 inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-none bg-light-surface border border-light-outline-variant transition-colors duration-state-change hover:bg-light-surface-container-high ${
            isWishlisted ? 'text-error' : 'text-light-on-surface hover:text-light-primary'
          }`}
        >
          <span
            className="material-symbols-outlined text-[16px] sm:text-[18px]"
            style={{ fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" }}
            aria-hidden="true"
          >
            favorite
          </span>
        </button>

        {showQuickView && (
          <button
            type="button"
            onClick={handleQuickView}
            className="hidden sm:block absolute bottom-3 left-3 right-3 z-20 rounded-none bg-light-surface text-light-on-surface border border-light-outline-variant py-gutter-sm font-mono text-xs uppercase tracking-wider opacity-0 translate-y-2 transition-all duration-state-change group-hover:opacity-100 group-hover:translate-y-0 hover:bg-light-primary hover:text-light-on-primary"
          >
            Quick View
          </button>
        )}
      </div>

      <Link
        to={`/product/${product.id}`}
        className="p-2.5 sm:p-gutter-md flex-1 flex flex-col justify-between gap-2 sm:gap-gutter-sm min-w-0"
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-gutter-sm min-w-0">
          <div className="min-w-0">
            <p className="font-label text-[10px] sm:text-label-sm uppercase text-on-surface-variant truncate">
              {product.brand}
            </p>
            <h3 className="font-title text-xs sm:text-title-md text-on-surface truncate">
              {product.name}
            </h3>
          </div>
          <div className="sm:text-right flex sm:block items-baseline gap-1.5 shrink-0">
            <span className="font-title text-xs sm:text-title-md text-on-surface tabular-nums block">
              {formatINR(sellingPrice)}
            </span>
            {originalPrice > sellingPrice && (
              <span className="font-body text-[10px] sm:text-body-sm text-on-surface-variant line-through tabular-nums block">
                {formatINR(originalPrice)}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-1.5 text-on-surface-variant font-body text-[11px] sm:text-body-sm tabular-nums">
          <span className="inline-flex items-center gap-0.5 sm:gap-1 shrink-0">
            <span
              className="material-symbols-outlined text-[14px] sm:text-[16px] text-accent-light"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              star
            </span>
            <span>
              {(product.rating ?? 4.8).toFixed(1)}
              {showReviewCount && product.reviewCount ? ` (${product.reviewCount})` : ''}
            </span>
          </span>
          <span className="font-label text-[10px] sm:text-label-sm uppercase text-on-surface-variant truncate">
            {totalStock > 0 ? `${totalStock} left` : 'Out'}
          </span>
        </div>
      </Link>
    </article>
  );
}
