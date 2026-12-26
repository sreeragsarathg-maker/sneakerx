import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout';
import SneakerImage from '../components/SneakerImage.jsx';
import { addToCart } from '../store/slices/cartSlice.js';
import {
  removeFromWishlist,
  selectWishlistItems,
} from '../store/slices/wishlistSlice.js';
import { showToast } from '../store/slices/uiSlice.js';
import { formatINR } from '../utils/formatters.js';
import { getPrimaryImage, getSellingPrice } from '../utils/productHelpers.js';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const wishlistItems = useSelector(selectWishlistItems);
  const [previewEmpty, setPreviewEmpty] = useState(false);

  const isEmptyView = previewEmpty || wishlistItems.length === 0;

  const handleAddToCart = async (item) => {
    try {
      await dispatch(
        addToCart({
          productId: item.product.id,
          size: item.size,
          colorway: item.colorway,
          quantity: 1,
        })
      ).unwrap();
      dispatch(showToast(`Added ${item.product.name} (Size ${item.size}) to bag`));
    } catch {
      dispatch(showToast('Could not add item to bag'));
    }
  };

  const handleRemove = async (item) => {
    try {
      await dispatch(removeFromWishlist(item.id || item.product.id)).unwrap();
      dispatch(showToast(`Removed ${item.product.name} from wishlist`));
    } catch {
      dispatch(showToast('Could not remove wishlist item'));
    }
  };

  return (
    <Layout>
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-gutter-md md:px-gutter-xl py-section-sm">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md pb-gutter-lg border-b border-outline-variant mb-gutter-xl">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-accent-light">
              SAVED ROTATION ({wishlistItems.length})
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase tracking-tight mt-1">
              YOUR WISHLIST
            </h1>
          </div>

          {wishlistItems.length > 0 && (
            <button
              type="button"
              onClick={() => setPreviewEmpty((prev) => !prev)}
              className="self-start sm:self-auto rounded-full border border-outline-variant px-gutter-md py-gutter-sm font-label text-label-sm uppercase text-on-surface-variant hover:border-primary hover:text-on-surface"
            >
              {previewEmpty ? 'Show Saved Items' : 'Preview Empty State'}
            </button>
          )}
        </div>

        {!isEmptyView ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-gutter-lg">
            {wishlistItems.map((item) => (
              <article
                key={item.product.id}
                className="flex flex-col rounded-md bg-surface border border-outline-variant overflow-hidden min-w-0"
              >
                <Link
                  to={`/product/${item.product.id}`}
                  className="aspect-square bg-surface-container-low overflow-hidden block"
                >
                  <SneakerImage
                    src={getPrimaryImage(item.product)}
                    alt={item.product.name}
                    brand={item.product.brand}
                    category={item.product.category}
                    className="w-full h-full object-cover shoe-studio-sync transition-transform duration-card-hover hover:scale-105"
                  />
                </Link>
                <div className="p-2.5 sm:p-gutter-md flex flex-col gap-1 sm:gap-gutter-xs flex-1 min-w-0">
                  <p className="font-label text-[10px] sm:text-label-sm uppercase text-on-surface-variant truncate">
                    {item.product.brand}
                  </p>
                  <Link
                    to={`/product/${item.product.id}`}
                    className="font-title text-xs sm:text-title-md text-on-surface hover:text-accent-light truncate"
                  >
                    {item.product.name}
                  </Link>
                  <p className="font-body text-[11px] sm:text-body-sm text-on-surface-variant truncate">
                    Size {item.size} · {item.colorway}
                  </p>
                  <p className="font-title text-xs sm:text-title-md text-on-surface tabular-nums mt-0.5 sm:mt-gutter-xs">
                    {formatINR(getSellingPrice(item.product))}
                  </p>
                </div>
                <footer className="px-2.5 pb-2.5 pt-2 sm:px-gutter-md sm:pb-gutter-md sm:pt-gutter-sm border-t border-outline-variant flex flex-col min-[420px]:flex-row items-stretch min-[420px]:items-center justify-between gap-2 sm:gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(item)}
                    className="rounded-full bg-primary text-on-primary px-3 sm:px-gutter-lg py-2 font-label text-[11px] sm:text-label-md uppercase hover:bg-primary-hover text-center"
                  >
                    ADD TO CART
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(item)}
                    className="font-label text-xs sm:text-label-md text-on-surface-variant hover:text-error text-center py-1"
                  >
                    Remove
                  </button>
                </footer>
              </article>
            ))}
          </div>
        ) : (
          <div className="py-section-sm flex flex-col items-center text-center gap-gutter-md max-w-md mx-auto">
            <img
              src="/images/empty-wishlist.png"
              alt="Empty wishlist illustration"
              className="w-48 h-48 object-contain rounded-lg"
            />
            <h2 className="font-headline text-headline-md text-on-surface uppercase">
              Your wishlist is empty
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Save your favourite silhouettes and limited drops here to track stock in your size.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-md font-label text-label-lg uppercase tracking-wider hover:bg-primary-hover"
            >
              Explore Collection
            </Link>
          </div>
        )}
      </main>
    </Layout>
  );
}
