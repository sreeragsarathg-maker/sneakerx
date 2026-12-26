import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout';
import SneakerImage from '../components/SneakerImage.jsx';
import {
  applyCoupon,
  clearCart,
  selectCartItems,
  selectCartTotals,
} from '../store/slices/cartSlice.js';
import { placeOrder, selectUser } from '../store/slices/userSlice.js';
import { showToast } from '../store/slices/uiSlice.js';
import { formatINR } from '../utils/formatters.js';
import { getPrimaryImage } from '../utils/productHelpers.js';

const PAYMENT_METHODS = [
  {
    id: 'UPI (GPay / PhonePe)',
    title: 'UPI (GPay / PhonePe)',
    desc: 'Instant zero-fee verification',
  },
  {
    id: 'Credit / Debit Card',
    title: 'Credit / Debit Card',
    desc: 'Visa, Mastercard, RuPay',
  },
  {
    id: 'Net Banking',
    title: 'Net Banking',
    desc: 'All major Indian banks',
  },
  {
    id: 'Cash on Delivery',
    title: 'Cash on Delivery',
    desc: 'Pay at your doorstep',
  },
];

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const { currentUserId, profile, addresses } = useSelector(selectUser);

  const defaultAddr = addresses[0] || {
    street: '402, Pali Hill Residences, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pin: '400050',
  };
  const nameParts = (profile.name || 'Sreerag').split(' ');

  const [formState, setFormState] = useState({
    email: profile.email || 'sreeragsarathg@gmail.com',
    phone: profile.phone || '+91 98204 51290',
    firstName: nameParts[0] || 'Sreerag',
    lastName: nameParts.slice(1).join(' ') || '',
    street: defaultAddr.street,
    city: defaultAddr.city,
    state: defaultAddr.state,
    pin: defaultAddr.pin,
  });

  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].id);
  const [couponInput, setCouponInput] = useState(totals.couponCode || '');
  const [placedOrderId, setPlacedOrderId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleField = (field) => (e) => {
    setFormState((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;

    setSubmitting(true);
    const newOrderId = `SX-${Math.floor(90420 + Math.random() * 900)}`;

    try {
      await dispatch(
        placeOrder({
          orderId: newOrderId,
          customerId: currentUserId,
          customerName: `${formState.firstName} ${formState.lastName}`.trim(),
          customerEmail: formState.email,
          total: totals.total,
          paymentMethod,
          shippingAddress: `${formState.street}, ${formState.city}, ${formState.state} ${formState.pin}`,
          items: items.map((row) => ({
            productId: row.product.id,
            name: row.product.name,
            image: getPrimaryImage(row.product),
            size: row.size,
            colorway: row.colorway,
            price: row.unitPrice,
            quantity: row.quantity,
          })),
        })
      ).unwrap();

      await dispatch(clearCart()).unwrap();
      setPlacedOrderId(newOrderId);
      dispatch(showToast(`Order #${newOrderId} confirmed!`));
      setTimeout(() => {
        navigate('/profile');
      }, 1500);
    } catch {
      dispatch(showToast('Order failed — ensure JSON Server is running'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout hideChrome>
      <div className="min-h-screen flex flex-col text-on-surface">
        {/* Focused Task-Flow Header */}
        <header className="relative z-10 bg-surface border-b border-outline-variant">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-gutter-md md:px-gutter-xl h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-gutter-md">
            <Link
              to="/"
              aria-label="SNEAKERX Home"
              className="flex items-center shrink-0"
            >
              <img
                src="/images/sneakerx-logo.png"
                alt="SNEAKERX"
                className="h-8 min-[375px]:h-10 md:h-12 w-auto object-contain"
              />
            </Link>
            <div className="flex items-center gap-1 sm:gap-gutter-xs text-on-surface-variant font-label text-[11px] sm:text-label-sm uppercase tracking-wider shrink-0">
              <span
                className="material-symbols-outlined text-[16px] sm:text-[18px] text-success"
                aria-hidden="true"
              >
                lock
              </span>
              <span className="hidden sm:inline">256-Bit Encrypted Checkout</span>
              <span className="sm:hidden">Secure</span>
            </div>
            <Link
              to="/cart"
              className="font-label text-xs sm:text-label-md uppercase text-on-surface hover:text-accent-light whitespace-nowrap shrink-0"
            >
              Back to Bag
            </Link>
          </div>
        </header>

        <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-gutter-md md:px-gutter-xl py-section-sm">
          <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-on-surface uppercase tracking-tight mb-gutter-xl">
            CHECKOUT
          </h1>

          {placedOrderId ? (
            <div className="max-w-lg mx-auto rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
              <span
                className="material-symbols-outlined text-[48px] text-success"
                aria-hidden="true"
              >
                check_circle
              </span>
              <h2 className="font-headline text-headline-md text-on-surface uppercase">
                Order #{placedOrderId} Placed
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Thank you, {formState.firstName}. Your order has been saved to JSON Server and is ready for tracking in your profile.
              </p>
              <Link
                to="/profile"
                className="rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-sm font-label text-label-md uppercase tracking-wider hover:bg-primary-hover"
              >
                Track Order
              </Link>
            </div>
          ) : items.length === 0 ? (
            <div className="max-w-lg mx-auto rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <h2 className="font-headline text-headline-sm uppercase">
                No items in bag
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Add sneakers to your bag before checking out.
              </p>
              <Link
                to="/shop"
                className="rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-sm font-label text-label-md uppercase tracking-wider hover:bg-primary-hover"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handlePlaceOrder}
              className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
            >
              {/* Left: Forms */}
              <div className="lg:col-span-7 flex flex-col gap-gutter-xl">
                <section className="rounded-md border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                    1. Contact Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">
                        Email Address
                      </span>
                      <input
                        type="email"
                        required
                        value={formState.email}
                        onChange={handleField('email')}
                        className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">
                        Mobile Number
                      </span>
                      <input
                        type="tel"
                        required
                        value={formState.phone}
                        onChange={handleField('phone')}
                        className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                    </label>
                  </div>
                </section>

                <section className="rounded-md border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                    2. Delivery Address
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">
                        First Name
                      </span>
                      <input
                        type="text"
                        required
                        value={formState.firstName}
                        onChange={handleField('firstName')}
                        className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">
                        Last Name
                      </span>
                      <input
                        type="text"
                        required
                        value={formState.lastName}
                        onChange={handleField('lastName')}
                        className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Street Address &amp; Apartment
                    </span>
                    <input
                      type="text"
                      required
                      value={formState.street}
                      onChange={handleField('street')}
                      className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">
                        City
                      </span>
                      <input
                        type="text"
                        required
                        value={formState.city}
                        onChange={handleField('city')}
                        className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">
                        State
                      </span>
                      <input
                        type="text"
                        required
                        value={formState.state}
                        onChange={handleField('state')}
                        className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">
                        PIN Code
                      </span>
                      <input
                        type="text"
                        required
                        value={formState.pin}
                        onChange={handleField('pin')}
                        className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-md tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                    </label>
                  </div>
                </section>

                <section className="rounded-md border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                    3. Payment Method
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    {PAYMENT_METHODS.map((method) => {
                      const active = paymentMethod === method.id;
                      return (
                        <label
                          key={method.id}
                          className={`flex items-center gap-gutter-sm rounded p-gutter-md cursor-pointer transition-colors duration-state-change ${
                            active
                              ? 'border-2 border-primary bg-surface-container-low'
                              : 'border border-outline-variant bg-surface hover:border-primary'
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            checked={active}
                            onChange={() => setPaymentMethod(method.id)}
                            className="text-primary focus:ring-primary"
                          />
                          <div>
                            <p className="font-title text-title-md text-on-surface">
                              {method.title}
                            </p>
                            <p className="font-body text-body-sm text-on-surface-variant">
                              {method.desc}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Right: Order Summary */}
              <aside className="lg:col-span-5 rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                  Order Summary
                </h2>

                <div className="flex flex-col gap-gutter-sm pb-gutter-md border-b border-outline-variant">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-gutter-md">
                      <SneakerImage
                        src={getPrimaryImage(item.product)}
                        alt={item.product.name}
                        brand={item.product.brand}
                        compact
                        className="w-16 h-16 rounded bg-surface-container-low object-cover shoe-studio-sync border border-outline-variant shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-title text-title-md text-on-surface truncate">
                          {item.product.name}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          Size {item.size} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="font-title text-title-md tabular-nums">
                        {formatINR(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Coupon Code */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (SNEAKERX10)"
                    aria-label="Coupon code"
                    className="flex-1 min-w-0 rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-sm focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => dispatch(applyCoupon(couponInput))}
                    className="shrink-0 rounded border border-primary bg-surface px-gutter-md py-gutter-sm font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary"
                  >
                    Apply
                  </button>
                </div>
                {totals.couponError && (
                  <p className="font-body text-body-sm text-error">
                    {totals.couponError}
                  </p>
                )}

                <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
                  <div className="flex justify-between font-body text-body-md">
                    <span className="text-on-surface-variant">Subtotal</span>
                    <span className="tabular-nums">{formatINR(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between font-body text-body-md">
                    <span className="text-on-surface-variant">Shipping</span>
                    <span className="text-success font-label text-label-md uppercase">
                      FREE
                    </span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex justify-between font-body text-body-md">
                      <span className="text-on-surface-variant">
                        Discount ({totals.couponCode})
                      </span>
                      <span className="text-accent-light tabular-nums">
                        −{formatINR(totals.discount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-gutter-sm border-t border-outline-variant">
                    <span className="font-headline text-headline-sm uppercase">
                      Total
                    </span>
                    <span className="font-headline text-headline-md tabular-nums">
                      {formatINR(totals.total)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary py-gutter-md font-label text-label-lg uppercase tracking-wider hover:bg-primary-hover transition-colors duration-state-change disabled:opacity-60"
                >
                  {submitting
                    ? 'Placing Order...'
                    : `Place Order · ${formatINR(totals.total)}`}
                </button>
              </aside>
            </form>
          )}
        </main>
      </div>
    </Layout>
  );
}
