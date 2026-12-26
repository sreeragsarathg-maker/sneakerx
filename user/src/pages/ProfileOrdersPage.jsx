import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout';
import SneakerImage from '../components/SneakerImage.jsx';
import { ALL_SIZES } from '../data/products';
import {
  addAddress,
  logout,
  logUserActivity,
  selectUser,
  updateProfile,
} from '../store/slices/userSlice.js';
import { showToast } from '../store/slices/uiSlice.js';
import { formatINR } from '../utils/formatters.js';

const ORDER_STEPS = ['Confirmed', 'Packed', 'In Transit', 'Delivered'];

export default function ProfileOrdersPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, currentUserId, profile, addresses, orders } =
    useSelector(selectUser);

  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [phoneInput, setPhoneInput] = useState(profile.phone);
  const [sizeInput, setSizeInput] = useState(profile.preferredSize);

  const [addingAddress, setAddingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: '',
    street: '',
    city: '',
    state: '',
    pin: '',
  });

  useEffect(() => {
    setNameInput(profile.name);
    setPhoneInput(profile.phone);
    setSizeInput(profile.preferredSize);
  }, [profile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await dispatch(
        updateProfile({
          name: nameInput.trim() || profile.name,
          phone: phoneInput.trim() || profile.phone,
          preferredSize: Number(sizeInput),
        })
      ).unwrap();
      setEditingProfile(false);
      dispatch(showToast('Profile saved'));
    } catch {
      dispatch(showToast('Failed to save profile'));
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await dispatch(addAddress(newAddress)).unwrap();
      setNewAddress({ label: '', street: '', city: '', state: '', pin: '' });
      setAddingAddress(false);
      dispatch(showToast('Saved new delivery address'));
    } catch {
      dispatch(showToast('Failed to save address'));
    }
  };

  const handleSignOut = () => {
    dispatch(
      logUserActivity({
        type: 'logout',
        userId: currentUserId,
        userName: profile.name,
        userEmail: profile.email,
        detail: 'Signed out from Member Account',
      })
    );
    dispatch(logout());
    dispatch(showToast('Signed out'));
    navigate('/auth');
  };

  if (!isAuthenticated) {
    return (
      <Layout>
        <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-gutter-md md:px-gutter-xl py-section-lg flex flex-col items-center text-center gap-gutter-md">
          <span className="material-symbols-outlined text-[48px] text-on-surface-variant" aria-hidden="true">
            person_off
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-headline-lg uppercase">
            Sign in to view your account
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Access your saved delivery addresses, preferred shoe sizing, and live order tracking.
          </p>
          <Link
            to="/auth"
            className="rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-md font-label text-label-lg uppercase tracking-wider hover:bg-primary-hover"
          >
            Sign In / Create Account
          </Link>
        </main>
      </Layout>
    );
  }

  return (
    <Layout>
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-gutter-md md:px-gutter-xl py-section-sm">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md pb-gutter-lg border-b border-outline-variant mb-gutter-xl">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-accent-light">
              MEMBER ACCOUNT
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase tracking-tight mt-1">
              {profile.name}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="self-start sm:self-auto font-label text-label-md uppercase text-on-surface-variant hover:text-on-surface"
          >
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left Column: Profile Info + Saved Addresses */}
          <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
            <section className="rounded-md border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                  Profile Details
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingProfile((prev) => !prev)}
                  className="inline-flex items-center gap-1 font-label text-label-sm uppercase text-accent-light hover:underline"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    edit
                  </span>
                  <span>{editingProfile ? 'Cancel' : 'Edit'}</span>
                </button>
              </div>

              <div className="flex flex-col gap-gutter-xs font-body text-body-md">
                <p className="text-on-surface font-title">{profile.name}</p>
                <p className="text-on-surface-variant">{profile.email}</p>
                <p className="text-on-surface-variant tabular-nums">{profile.phone}</p>
                <p className="text-on-surface-variant">
                  Preferred Size: {profile.preferredSize}
                </p>
              </div>

              {editingProfile && (
                <form
                  onSubmit={handleSaveProfile}
                  className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm"
                >
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    aria-label="Edit name"
                    className="rounded border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm"
                  />
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    aria-label="Edit phone"
                    className="rounded border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm"
                  />
                  <select
                    aria-label="Preferred size"
                    value={sizeInput}
                    onChange={(e) => setSizeInput(Number(e.target.value))}
                    className="rounded border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm"
                  >
                    {ALL_SIZES.map((s) => (
                      <option key={s} value={s}>
                        Preferred: Size {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-full bg-primary text-on-primary py-gutter-xs font-label text-label-sm uppercase hover:bg-primary-hover"
                  >
                    Save Changes
                  </button>
                </form>
              )}
            </section>

            <section className="rounded-md border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                  Saved Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setAddingAddress((prev) => !prev)}
                  className="font-label text-label-sm uppercase text-accent-light hover:underline"
                >
                  {addingAddress ? 'Close' : '+ Add'}
                </button>
              </div>

              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded bg-surface-container-low p-gutter-md flex flex-col gap-gutter-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm uppercase text-accent-light">
                      {addr.label}
                    </span>
                    <span
                      className="material-symbols-outlined text-[18px] text-on-surface-variant"
                      aria-hidden="true"
                    >
                      location_on
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface">
                    {addr.street}, {addr.city}, {addr.state} {addr.pin}
                  </p>
                </div>
              ))}

              {addingAddress && (
                <form
                  onSubmit={handleAddAddress}
                  className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-sm"
                >
                  <input
                    type="text"
                    placeholder="Label (e.g. Studio)"
                    required
                    value={newAddress.label}
                    onChange={(e) =>
                      setNewAddress((prev) => ({ ...prev, label: e.target.value }))
                    }
                    className="rounded border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm"
                  />
                  <input
                    type="text"
                    placeholder="Street & Apartment"
                    required
                    value={newAddress.street}
                    onChange={(e) =>
                      setNewAddress((prev) => ({ ...prev, street: e.target.value }))
                    }
                    className="rounded border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="City"
                      required
                      value={newAddress.city}
                      onChange={(e) =>
                        setNewAddress((prev) => ({ ...prev, city: e.target.value }))
                      }
                      className="rounded border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      required
                      value={newAddress.state}
                      onChange={(e) =>
                        setNewAddress((prev) => ({ ...prev, state: e.target.value }))
                      }
                      className="rounded border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm"
                    />
                    <input
                      type="text"
                      placeholder="PIN"
                      required
                      value={newAddress.pin}
                      onChange={(e) =>
                        setNewAddress((prev) => ({ ...prev, pin: e.target.value }))
                      }
                      className="rounded border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-primary text-on-primary py-gutter-xs font-label text-label-sm uppercase hover:bg-primary-hover"
                  >
                    Save Address
                  </button>
                </form>
              )}
            </section>
          </div>

          {/* Right Column: Order History & Tracking */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-md text-on-surface uppercase">
              Order History &amp; Tracking
            </h2>

            {orders.length === 0 ? (
              <div className="rounded-md border border-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                <p className="font-body text-body-md text-on-surface-variant">
                  No orders placed yet. Explore our 100+ sneakers to place your first order.
                </p>
                <Link
                  to="/shop"
                  className="rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-sm font-label text-label-md uppercase hover:bg-primary-hover"
                >
                  Shop Collection
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-md border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-outline-variant">
                    <div>
                      <p className="font-mono text-mono-sm text-on-surface-variant">
                        ORDER #{order.id}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {order.status === 'DELIVERED'
                          ? `Delivered on ${order.date}`
                          : `Placed on ${order.date}`}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm uppercase ${
                        order.statusTone === 'success'
                          ? 'bg-success text-on-success'
                          : order.statusTone === 'primary'
                          ? 'bg-primary text-on-primary'
                          : 'bg-accent text-on-accent'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="flex flex-col gap-gutter-sm">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${item.productId}-${idx}`}
                        className="flex items-center gap-gutter-md"
                      >
                        <Link
                          to={`/product/${item.productId}`}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded bg-surface-container-low overflow-hidden border border-outline-variant shrink-0"
                        >
                          <SneakerImage
                            src={item.image}
                            alt={item.name}
                            compact
                            className="w-full h-full object-cover shoe-studio-sync"
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link
                            to={`/product/${item.productId}`}
                            className="font-title text-sm sm:text-title-md text-on-surface hover:text-accent-light block truncate"
                          >
                            {item.name}
                          </Link>
                          <p className="font-body text-xs sm:text-body-sm text-on-surface-variant">
                            Size {item.size} · {item.colorway}
                            {item.quantity > 1 ? ` · Qty ${item.quantity}` : ''}
                          </p>
                        </div>
                        <span className="font-title text-sm sm:text-title-md tabular-nums shrink-0">
                          {formatINR(item.price * (item.quantity || 1))}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.step > 0 && order.step < 4 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-gutter-xs pt-gutter-sm">
                      {ORDER_STEPS.map((label, idx) => {
                        const stepNum = idx + 1;
                        const isDone = stepNum < order.step;
                        const isCurrent = stepNum === order.step;
                        return (
                          <div key={label} className="flex flex-col gap-1 min-w-0">
                            <div
                              className={`h-1.5 rounded-full ${
                                isDone
                                  ? 'bg-primary'
                                  : isCurrent
                                  ? 'bg-accent'
                                  : 'bg-surface-container-high'
                              }`}
                            />
                            <span
                              className={`font-label text-[11px] sm:text-label-sm truncate ${
                                isDone
                                  ? 'text-on-surface'
                                  : isCurrent
                                  ? 'text-accent-light'
                                  : 'text-on-surface-variant'
                              }`}
                            >
                              {label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      </main>
    </Layout>
  );
}
