import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout';
import HeroSection from '../components/home/HeroSection.jsx';
import SilhouettesCarousel from '../components/home/SilhouettesCarousel.jsx';
import CatalogArchiveSection from '../components/home/CatalogArchiveSection.jsx';
import ShoppingBagSection from '../components/home/ShoppingBagSection.jsx';
import ContactSection from '../components/home/ContactSection.jsx';
import {
  selectActiveProducts,
  selectCatalogError,
  selectCatalogStatus,
  selectCategoryNames,
} from '../store/slices/catalogSlice.js';
import {
  addToCart,
  selectCartCount,
  selectCartItems,
  selectCartTotals,
} from '../store/slices/cartSlice.js';
import {
  selectWishlistIds,
  toggleWishlistItem,
} from '../store/slices/wishlistSlice.js';
import { logUserActivity, selectUser } from '../store/slices/userSlice.js';
import { showToast } from '../store/slices/uiSlice.js';
import { getDefaultColorway, getDefaultSize } from '../utils/productHelpers.js';

export default function HomePage() {
  const dispatch = useDispatch();
  const location = useLocation();

  const products = useSelector(selectActiveProducts);
  const categoryNames = useSelector(selectCategoryNames);
  const status = useSelector(selectCatalogStatus);
  const error = useSelector(selectCatalogError);
  const cartItems = useSelector(selectCartItems);
  const cartCount = useSelector(selectCartCount);
  const totals = useSelector(selectCartTotals);
  const wishlistIds = useSelector(selectWishlistIds);
  const { profile } = useSelector(selectUser);

  const [addedProductId, setAddedProductId] = useState(null);

  useEffect(() => {
    const hashId = location.hash?.replace(/^#/, '');
    if (hashId) {
      const el = document.getElementById(hashId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    window.scrollTo({
      top: 0,
      behavior: window.scrollY > 0 ? 'smooth' : 'auto',
    });
  }, [location.hash, location.key]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddShoe = async (product) => {
    try {
      const size = getDefaultSize(product);
      const colorway = getDefaultColorway(product);
      await dispatch(
        addToCart({ productId: product.id, size, colorway, quantity: 1 })
      ).unwrap();
      setAddedProductId(product.id);
      dispatch(
        logUserActivity({
          type: 'cart_add',
          userName: profile.name,
          userEmail: profile.email,
          productId: product.id,
          productName: product.name,
          detail: `Added ${product.name} (UK ${size}) from Home`,
        })
      );
      dispatch(showToast(`${product.name} added to bag`));
      setTimeout(() => {
        setAddedProductId((curr) => (curr === product.id ? null : curr));
      }, 1200);
    } catch {
      dispatch(showToast('Could not add sneaker to bag'));
    }
  };

  const handleToggleWishlist = async (product) => {
    const isWishlisted = wishlistIds.includes(String(product.id));
    try {
      await dispatch(
        toggleWishlistItem({
          productId: product.id,
          size: getDefaultSize(product),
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

  return (
    <Layout footerVariant="full">
      <main id="top" className="flex-1 text-light-on-surface font-body">
        <HeroSection
          products={products}
          onShopNow={() => scrollToSection('silhouettes')}
        />

        <SilhouettesCarousel
          products={products}
          wishlistIds={wishlistIds}
          addedProductId={addedProductId}
          onAddToBag={handleAddShoe}
          onToggleWishlist={handleToggleWishlist}
        />

        <CatalogArchiveSection
          products={products}
          categoryNames={categoryNames}
          status={status}
          error={error}
          wishlistIds={wishlistIds}
          addedProductId={addedProductId}
          onAddToBag={handleAddShoe}
          onToggleWishlist={handleToggleWishlist}
        />

        <ShoppingBagSection
          cartItems={cartItems}
          cartCount={cartCount}
          totals={totals}
          onBrowseSilhouettes={() => scrollToSection('silhouettes')}
        />

        <ContactSection />
      </main>
    </Layout>
  );
}
