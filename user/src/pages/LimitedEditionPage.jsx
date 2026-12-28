import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout.jsx';
import FallingSneakers from '../components/FallingSneakers.jsx';
import VaultSpotlightStage from '../components/limited/VaultSpotlightStage.jsx';
import VaultEditionCard from '../components/limited/VaultEditionCard.jsx';
import {
  applyPresetFilter,
  fetchProducts,
  selectCatalogError,
  selectCatalogStatus,
  selectLimitedEditionProducts,
} from '../store/slices/catalogSlice.js';
import { addToCart } from '../store/slices/cartSlice.js';
import {
  selectWishlistIds,
  toggleWishlistItem,
} from '../store/slices/wishlistSlice.js';
import { logUserActivity, selectUser } from '../store/slices/userSlice.js';
import { openQuickView, showToast } from '../store/slices/uiSlice.js';
import { getDefaultColorway, getDefaultSize } from '../utils/productHelpers.js';

const PROVENANCE_PILLARS = [
  {
    code: '01 // AUTHENTICITY',
    title: 'NFC SERIALIZED VAULT SEAL',
    detail:
      'Every Limited Edition silhouette ships with an individually numbered tamper-evident hangtag tied to this drop allocation.',
  },
  {
    code: '02 // PACKAGING',
    title: 'DOUBLE-BOXED COLLECTOR DISPATCH',
    detail:
      'Reinforced archive outer cartons protect original shoe boxes against transit corners, humidity, and creasing.',
  },
  {
    code: '03 // ALLOCATION',
    title: 'STRICTLY CAPPED RELEASE',
    detail:
      'Only six curated silhouettes live inside the SneakerX Vault. Once size stock depletes, no general restock is guaranteed.',
  },
];

/** Compute remaining HH:MM:SS until the daily 23:59:59 vault cycle reset. */
function getCycleCountdown() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const hrs = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const secs = String(diffSec % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

/** Dedicated Dark Burgundy & Espresso Vault Lounge displaying only curated Limited Edition drops. */
export default function LimitedEditionPage() {
  const dispatch = useDispatch();
  const stageRef = useRef(null);

  const vaultProducts = useSelector(selectLimitedEditionProducts);
  const status = useSelector(selectCatalogStatus);
  const error = useSelector(selectCatalogError);
  const wishlistIds = useSelector(selectWishlistIds);
  const { profile } = useSelector(selectUser);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(8);
  const [addedId, setAddedId] = useState(null);
  const [countdown, setCountdown] = useState(() => getCycleCountdown());

  const safeIndex = activeIndex < vaultProducts.length ? activeIndex : 0;
  const activeProduct = vaultProducts[safeIndex] || null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (activeProduct) {
      setSelectedSize(getDefaultSize(activeProduct));
    }
  }, [activeProduct?.id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getCycleCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSelectStageIndex = (idx, shouldScroll = false) => {
    setActiveIndex(idx);
    if (shouldScroll && stageRef.current) {
      stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleClaimPair = async (product, size) => {
    try {
      const colorway = getDefaultColorway(product);
      await dispatch(
        addToCart({ productId: product.id, size, colorway, quantity: 1 })
      ).unwrap();
      setAddedId(product.id);
      dispatch(
        logUserActivity({
          type: 'cart_add',
          userName: profile.name,
          userEmail: profile.email,
          productId: product.id,
          productName: product.name,
          detail: `Claimed Vault Edition ${product.name} (UK ${size})`,
        })
      );
      dispatch(showToast(`${product.name} (UK ${size}) added to bag`));
      setTimeout(() => {
        setAddedId((curr) => (curr === product.id ? null : curr));
      }, 1400);
    } catch {
      dispatch(showToast('Could not claim pair into bag'));
    }
  };

  const handleToggleWishlist = async (product, size) => {
    const isWishlisted = wishlistIds.includes(String(product.id));
    try {
      await dispatch(
        toggleWishlistItem({
          productId: product.id,
          size: size || getDefaultSize(product),
          colorway: getDefaultColorway(product),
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
            ? `Removed ${product.name} from vault wishlist`
            : `Saved ${product.name} to vault wishlist`,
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

  return (
    <Layout footerVariant="compact">
      <FallingSneakers />
      <main className="flex-1 bg-[#160F11] text-[#F3EBDD] border-b border-[#F3EBDD]/10">
        {/* Top Vault Telemetry Banner */}
        <section className="relative z-10 border-b border-[#F3EBDD]/15 bg-gradient-to-r from-[#251B1D]/95 via-[#541C2A]/65 to-[#251B1D]/95">
          <div className="max-w-[1680px] mx-auto px-4 sm:px-gutter-lg lg:px-page-margin py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 bg-[#F3EBDD] text-[#251B1D] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em]">
                <span className="w-2 h-2 rounded-full bg-[#541C2A]" aria-hidden="true" />
                SX VAULT LOUNGE
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#F3EBDD]/85">
                EXCLUSIVE ALLOCATION · {String(vaultProducts.length).padStart(2, '0')} CURATED SILHOUETTES
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#D6CBBB]">
                <span>CYCLE WINDOW</span>
                <span className="px-2.5 py-1 bg-[#160F11] border border-[#F3EBDD]/25 text-[#F3EBDD] font-bold tabular-nums">
                  {countdown}
                </span>
              </div>

              <Link
                to="/shop"
                onClick={() => dispatch(applyPresetFilter({}))}
                className="font-mono text-xs uppercase tracking-[0.16em] text-[#F3EBDD] border-b border-[#F3EBDD]/40 pb-0.5 hover:border-[#F3EBDD] transition-colors"
              >
                Full Catalog →
              </Link>
            </div>
          </div>
        </section>

        {/* Hero Editorial Intro + Interactive Vault Spotlight Stage */}
        <section
          ref={stageRef}
          className="relative z-10 max-w-[1680px] mx-auto px-4 sm:px-gutter-lg lg:px-page-margin pt-8 sm:pt-12 pb-10 sm:pb-14 scroll-mt-20"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#D6CBBB]">
                PRIVATE DROP EDITION // DEEP CRIMSON VAULT
              </span>
              <h1 className="font-headline text-[36px] min-[375px]:text-[42px] leading-[0.95] sm:text-[62px] lg:text-[74px] uppercase tracking-[-0.015em] text-[#F3EBDD] mt-2">
                LIMITED EDITION VAULT
              </h1>
            </div>
            <p className="font-body text-body-md text-[#D6CBBB] max-w-md lg:text-right">
              Only hand-picked collector silhouettes enter the SneakerX Vault. Switch between all six numbered releases below to inspect allocations and claim your UK size.
            </p>
          </div>

          {status === 'loading' && vaultProducts.length === 0 ? (
            <div className="h-[520px] border border-[#F3EBDD]/15 bg-[#21171A]/75 animate-pulse" />
          ) : status === 'failed' && vaultProducts.length === 0 ? (
            <div className="border border-[#F3EBDD]/20 bg-[#21171A]/90 p-10 text-center flex flex-col items-center gap-4">
              <span className="material-symbols-outlined text-[42px] text-[#F3EBDD]" aria-hidden="true">
                cloud_off
              </span>
              <h2 className="font-headline text-3xl uppercase text-[#F3EBDD]">
                Vault Server Offline
              </h2>
              <p className="font-body text-body-md text-[#D6CBBB] max-w-md">
                {error || 'Start the backend JSON server to load Limited Edition allocations.'}
              </p>
              <button
                type="button"
                onClick={() => dispatch(fetchProducts())}
                className="bg-[#F3EBDD] text-[#251B1D] px-6 py-3 font-mono text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors"
              >
                Retry Vault Sync
              </button>
            </div>
          ) : vaultProducts.length === 0 ? (
            <div className="border border-[#F3EBDD]/20 bg-[#21171A]/90 p-12 text-center flex flex-col items-center gap-4">
              <h2 className="font-headline text-3xl uppercase text-[#F3EBDD]">
                Vault Currently Sealed
              </h2>
              <p className="font-body text-body-md text-[#D6CBBB] max-w-md">
                No Limited Edition silhouettes are currently active in the Vault. Explore the full rotation while the next drop prepares.
              </p>
              <Link
                to="/shop"
                onClick={() => dispatch(applyPresetFilter({}))}
                className="bg-[#F3EBDD] text-[#251B1D] px-6 py-3 font-mono text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors"
              >
                Open Full Shop
              </Link>
            </div>
          ) : (
            <VaultSpotlightStage
              vaultProducts={vaultProducts}
              activeIndex={safeIndex}
              onSelectIndex={(idx) => handleSelectStageIndex(idx, false)}
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
              isWishlisted={wishlistIds.includes(String(activeProduct?.id))}
              isAdded={addedId === activeProduct?.id}
              onClaimPair={handleClaimPair}
              onToggleWishlist={handleToggleWishlist}
            />
          )}
        </section>

        {/* Serialized Editions Gallery */}
        {vaultProducts.length > 0 && (
          <section className="relative z-10 border-t border-[#F3EBDD]/15 bg-[#1B1215]/75">
            <div className="max-w-[1680px] mx-auto px-4 sm:px-gutter-lg lg:px-page-margin py-12 sm:py-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#F3EBDD]/15 mb-8">
                <div>
                  <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#D6CBBB]">
                    SERIALIZED DROPS // ONLY {vaultProducts.length} VAULT PAIRS
                  </span>
                  <h2 className="font-headline text-3xl sm:text-4xl uppercase text-[#F3EBDD] mt-1">
                    THE COLLECTOR LINEUP
                  </h2>
                </div>
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#D6CBBB]">
                  CLICK FOCUS ICON TO STAGE ABOVE OR CLAIM DIRECTLY
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8">
                {vaultProducts.map((product, idx) => (
                  <VaultEditionCard
                    key={product.id}
                    product={product}
                    index={idx}
                    totalCount={vaultProducts.length}
                    isFocused={idx === safeIndex}
                    isWishlisted={wishlistIds.includes(String(product.id))}
                    isAdded={addedId === product.id}
                    onFocusStage={(targetIdx) => handleSelectStageIndex(targetIdx, true)}
                    onClaimPair={handleClaimPair}
                    onToggleWishlist={handleToggleWishlist}
                    onQuickView={(id) => dispatch(openQuickView(id))}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Provenance & Vault Guarantee Footer Strip */}
        <section className="relative z-10 border-t border-[#F3EBDD]/15 bg-[#140D0F]">
          <div className="max-w-[1680px] mx-auto px-4 sm:px-gutter-lg lg:px-page-margin py-10 sm:py-14">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PROVENANCE_PILLARS.map((item) => (
                <div
                  key={item.code}
                  className="border border-[#F3EBDD]/15 bg-[#21171A]/65 p-6 flex flex-col gap-2"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D6CBBB]">
                    {item.code}
                  </span>
                  <h3 className="font-headline text-xl uppercase tracking-wide text-[#F3EBDD]">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-sm text-[#D6CBBB]/85 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
