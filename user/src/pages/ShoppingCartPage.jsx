import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout';
import SneakerImage from '../components/SneakerImage.jsx';
import {
  applyCoupon,
  removeCoupon,
  removeFromCart,
  selectCartCount,
  selectCartItems,
  selectCartTotals,
  updateCartQuantity,
} from '../store/slices/cartSlice.js';
import { showToast } from '../store/slices/uiSlice.js';
import { formatINR } from '../utils/formatters.js';
import { getPrimaryImage } from '../utils/productHelpers.js';

export default function ShoppingCartPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const cartCount = useSelector(selectCartCount);
  const totals = useSelector(selectCartTotals);
  const [couponInput, setCouponInput] = useState(totals.couponCode || '');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    dispatch(applyCoupon(couponInput));
  };

  return (
    <Layout>
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-gutter-md md:px-gutter-xl py-section-sm">
        <div className="pb-gutter-lg border-b border-outline-variant mb-gutter-xl">
          <span className="font-label text-label-sm uppercase tracking-widest text-accent-light">
            {cartCount} {cartCount === 1 ? 'ITEM' : 'ITEMS'} IN BAG
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase tracking-tight mt-1">
            YOUR SHOPPING BAG
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="py-section-sm flex flex-col items-center text-center gap-gutter-md max-w-md mx-auto">
            <span className="material-symbols-outlined text-[48px] text-on-surface-variant" aria-hidden="true">
              shopping_bag
            </span>
            <h2 className="font-headline text-headline-md text-on-surface uppercase">
              Your shopping bag is empty
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Explore 100+ sneakers from Nike, Adidas, New Balance, and Puma to start your order.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-md font-label text-label-lg uppercase tracking-wider hover:bg-primary-hover"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Cart Items */}
            <div className="lg:col-span-8 flex flex-col divide-y divide-outline-variant border-t border-b border-outline-variant">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="py-5 sm:py-gutter-lg flex flex-col min-[360px]:flex-row gap-4 sm:gap-gutter-lg items-start sm:items-center"
                >
                  <Link
                    to={`/product/${item.product.id}`}
                    className="w-20 h-20 sm:w-28 sm:h-28 rounded-md bg-surface-container-low overflow-hidden shrink-0 border border-outline-variant"
                  >
                    <SneakerImage
                      src={getPrimaryImage(item.product)}
                      alt={item.product.name}
                      brand={item.product.brand}
                      category={item.product.category}
                      compact
                      className="w-full h-full object-cover shoe-studio-sync"
                    />
                  </Link>

                  <div className="flex-1 w-full min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-start justify-between gap-2 sm:gap-gutter-md">
                      <div className="min-w-0">
                        <p className="font-label text-label-sm uppercase text-on-surface-variant">
                          {item.product.brand}
                        </p>
                        <Link
                          to={`/product/${item.product.id}`}
                          className="font-headline text-headline-sm text-on-surface hover:text-accent-light block break-words"
                        >
                          {item.product.name}
                        </Link>
                      </div>
                      <p className="font-title text-title-md text-on-surface tabular-nums shrink-0">
                        {formatINR(item.lineTotal)}
                      </p>
                    </div>

                    <p className="font-body text-body-sm text-on-surface-variant">
                      Size: {item.size} · {item.colorway}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-gutter-sm">
                      <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(updateCartQuantity({ id: item.id, delta: -1 }))
                          }
                          aria-label="Decrease quantity"
                          className="w-9 h-9 inline-flex items-center justify-center hover:bg-surface-container-low rounded-l-full"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            remove
                          </span>
                        </button>
                        <span className="w-8 text-center font-label text-label-md tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(updateCartQuantity({ id: item.id, delta: 1 }))
                          }
                          aria-label="Increase quantity"
                          className="w-9 h-9 inline-flex items-center justify-center hover:bg-surface-container-low rounded-r-full"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            add
                          </span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={async () => {
                          await dispatch(removeFromCart(item.id));
                          dispatch(showToast(`Removed ${item.product.name} from bag`));
                        }}
                        className="inline-flex items-center gap-1 font-label text-label-sm uppercase text-on-surface-variant hover:text-error"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          delete
                        </span>
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Price Summary */}
            <aside className="lg:col-span-4 rounded-lg bg-surface-container-low border border-outline-variant p-4 sm:p-gutter-lg flex flex-col gap-gutter-md min-w-0">
              <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                Order Summary
              </h2>

              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo (SNEAKERX10)"
                  aria-label="Promo code"
                  className="flex-1 min-w-0 rounded border border-outline-variant bg-surface px-gutter-sm py-2 font-body text-body-sm focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded border border-primary bg-surface px-3 sm:px-gutter-md py-2 font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary"
                >
                  Apply
                </button>
              </form>
              {totals.couponError && (
                <p className="font-body text-body-sm text-error">{totals.couponError}</p>
              )}

              <div className="flex flex-col gap-gutter-sm pb-gutter-md border-b border-outline-variant">
                <div className="flex justify-between font-body text-body-md">
                  <span className="text-on-surface-variant">Subtotal</span>
                  <span className="text-on-surface tabular-nums">
                    {formatINR(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between font-body text-body-md">
                  <span className="text-on-surface-variant">Express Shipping</span>
                  <span className="text-success font-label text-label-md uppercase">
                    FREE
                  </span>
                </div>
                {totals.couponCode && (
                  <div className="flex justify-between font-body text-body-md">
                    <span className="text-on-surface-variant flex items-center gap-2">
                      <span>Member Discount ({totals.couponCode})</span>
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(removeCoupon());
                          setCouponInput('');
                        }}
                        className="text-xs underline text-on-surface-variant hover:text-on-surface"
                      >
                        Remove
                      </button>
                    </span>
                    <span className="text-accent-light tabular-nums">
                      −{formatINR(totals.discount)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-baseline">
                <span className="font-headline text-headline-sm text-on-surface uppercase">
                  Total
                </span>
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {formatINR(totals.total)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary py-gutter-md font-label text-label-lg uppercase tracking-wider hover:bg-primary-hover transition-colors duration-state-change"
              >
                PROCEED TO CHECKOUT
              </Link>

              <div className="flex items-center gap-gutter-sm text-on-surface-variant pt-gutter-xs">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  local_shipping
                </span>
                <span className="font-body text-body-sm">
                  Complimentary insured courier across India.
                </span>
              </div>
            </aside>
          </div>
        )}
      </main>
    </Layout>
  );
}
