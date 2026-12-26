import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import SneakerImage from '../SneakerImage.jsx';
import {
  applyCoupon,
  removeCoupon,
  removeFromCart,
  updateCartQuantity,
} from '../../store/slices/cartSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import { formatINR } from '../../utils/formatters.js';
import { getCutoutImage, getPrimaryImage } from '../../utils/productHelpers.js';

/** Interactive homepage shopping bag and order summary matching the Stitch design. */
export default function ShoppingBagSection({
  cartItems = [],
  cartCount = 0,
  totals = { subtotal: 0, discount: 0, total: 0, couponCode: null, couponError: null },
  onBrowseSilhouettes,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState(totals.couponCode || '');

  useEffect(() => {
    setPromoInput(totals.couponCode || '');
  }, [totals.couponCode]);

  const shippingFee = totals.subtotal === 0 || totals.subtotal >= 5000 ? 0 : 199;
  const orderTotal = Math.max(0, totals.total + shippingFee);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const trimmed = promoInput.trim().toUpperCase();
    dispatch(applyCoupon(trimmed));
    if (trimmed === 'SNEAKERX10' || trimmed === 'DROP20') {
      dispatch(showToast(`Promo code ${trimmed} applied`));
    }
  };

  const handleRemoveItem = async (item) => {
    try {
      await dispatch(removeFromCart(item.id)).unwrap();
      dispatch(showToast(`Removed ${item.product.name} from bag`));
    } catch {
      dispatch(showToast('Could not remove item from bag'));
    }
  };

  return (
    <section id="bag-section" className="border-b border-light-outline-variant">
      <div className="relative z-10 max-w-[1680px] mx-auto px-4 sm:px-gutter-lg lg:px-page-margin py-section-sm sm:py-section">
        <div className="flex flex-col gap-gutter-xs pb-gutter-lg mb-gutter-xl border-b border-light-outline-variant">
          <span className="font-label text-label-md text-light-on-surface-variant tabular-nums uppercase">
            {cartCount} {cartCount === 1 ? 'ITEM IN BAG' : 'ITEMS IN BAG'}
          </span>
          <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface uppercase">
            YOUR SHOPPING BAG
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {cartItems.length === 0 ? (
            <div className="lg:col-span-8 border border-light-outline-variant bg-light-surface-container-low p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
              <p className="font-body text-body-lg text-light-on-surface">
                Your bag is currently empty.
              </p>
              <div className="flex flex-wrap gap-gutter-md">
                <button
                  type="button"
                  onClick={onBrowseSilhouettes}
                  className="font-body text-label-lg text-light-primary hover:underline"
                >
                  Browse silhouettes
                </button>
                <Link
                  to="/shop"
                  className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary"
                >
                  Open full catalog →
                </Link>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-8 flex flex-col divide-y divide-light-outline-variant border-y border-light-outline-variant">
              {cartItems.map((item) => (
                <article
                  key={item.id}
                  className="py-gutter-lg flex flex-col sm:flex-row sm:items-stretch justify-between gap-4 sm:gap-gutter-lg"
                >
                  <div className="flex items-start gap-4 sm:gap-gutter-lg min-w-0">
                    <Link
                      to={`/product/${item.product.id}`}
                      className="w-24 h-24 sm:w-28 sm:h-28 card-ivory-stage border border-light-outline-variant rounded-none overflow-hidden shrink-0 p-2"
                    >
                      <SneakerImage
                        src={getCutoutImage(item.product)}
                        fallbackSrc={getPrimaryImage(item.product)}
                        alt={item.product.name}
                        brand={item.product.brand}
                        compact
                        className="w-full h-full object-contain block card-shoe-shadow"
                      />
                    </Link>

                    <div className="flex flex-col justify-between gap-gutter-sm min-w-0">
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                          {item.product.brand}
                        </span>
                        <Link
                          to={`/product/${item.product.id}`}
                          className="font-headline text-title-lg text-light-on-surface uppercase hover:text-light-primary transition-colors break-words"
                        >
                          {item.product.name}
                        </Link>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          Size: UK {item.size} · {item.colorway || 'Standard'}
                        </span>
                      </div>

                      <div className="inline-flex items-center self-start border border-light-outline-variant bg-light-surface">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => {
                            if (item.quantity > 1) {
                              dispatch(updateCartQuantity({ id: item.id, delta: -1 }));
                            } else {
                              handleRemoveItem(item);
                            }
                          }}
                          className="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg"
                        >
                          -
                        </button>
                        <span className="w-10 text-center font-label text-label-md text-light-on-surface tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            dispatch(updateCartQuantity({ id: item.id, delta: 1 }))
                          }
                          className="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0 pt-2.5 border-t border-light-outline-variant/50 sm:border-t-0 sm:pt-0 w-full sm:w-auto">
                    <span className="font-label text-title-md text-light-on-surface tabular-nums font-bold">
                      {formatINR(item.lineTotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item)}
                      className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant hover:text-light-primary uppercase"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        delete
                      </span>
                      <span>REMOVE</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <aside className="lg:col-span-4 bg-light-surface-container-low border border-light-outline-variant rounded-none p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
            <h3 className="font-headline text-headline-md text-light-on-surface uppercase">
              ORDER SUMMARY
            </h3>

            <form onSubmit={handleApplyPromo} className="flex flex-col gap-gutter-xs">
              <div className="flex items-stretch gap-gutter-xs">
                <input
                  id="promo-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code"
                  aria-label="Promo code"
                  className="flex-1 min-w-0 bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline px-gutter-md py-gutter-sm rounded-none font-label text-label-md uppercase focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
                <button
                  type="submit"
                  className="px-gutter-md py-gutter-sm bg-light-surface text-light-on-surface border border-light-on-surface rounded-none font-label text-label-md uppercase transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
                >
                  APPLY
                </button>
              </div>
              {totals.couponError && (
                <p className="font-body text-body-sm text-error">{totals.couponError}</p>
              )}
            </form>

            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Subtotal
                </span>
                <span className="font-label text-label-md text-light-on-surface tabular-nums">
                  {formatINR(totals.subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Express Shipping
                </span>
                <span className="font-label text-label-md text-light-primary tabular-nums">
                  {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                </span>
              </div>

              {totals.couponCode && totals.subtotal > 0 && totals.discount > 0 && (
                <div className="flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-xs flex-wrap">
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      Member Discount ({totals.couponCode})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPromoInput('');
                        dispatch(removeCoupon());
                        dispatch(showToast('Promo code removed'));
                      }}
                      className="font-body text-body-md text-light-on-surface underline hover:text-light-primary"
                    >
                      Remove
                    </button>
                  </div>
                  <span className="font-label text-label-md text-light-primary tabular-nums">
                    -{formatINR(totals.discount)}
                  </span>
                </div>
              )}

              <div className="flex items-baseline justify-between gap-gutter-md border-t border-light-outline-variant pt-gutter-md mt-gutter-xs">
                <span className="font-headline text-title-lg text-light-on-surface uppercase">
                  TOTAL
                </span>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {formatINR(orderTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate(cartItems.length > 0 ? '/checkout' : '/shop')}
              className="w-full inline-flex items-center justify-center bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md rounded-none border border-light-primary font-label text-label-lg uppercase transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              {cartItems.length > 0 ? 'PROCEED TO CHECKOUT' : 'EXPLORE FOOTWEAR'}
            </button>

            <p className="inline-flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                local_shipping
              </span>
              <span>Complimentary insured courier &amp; 30-day trail trial.</span>
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
