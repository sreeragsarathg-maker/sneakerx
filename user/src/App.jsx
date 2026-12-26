import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchCategories, fetchProducts } from './store/slices/catalogSlice.js';
import { fetchCart, fetchCoupons } from './store/slices/cartSlice.js';
import { fetchWishlist } from './store/slices/wishlistSlice.js';
import { fetchUserData, logout } from './store/slices/userSlice.js';
import HomePage from './pages/HomePage';
import LimitedEditionPage from './pages/LimitedEditionPage';
import ShopCatalogPage from './pages/ShopCatalogPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import WishlistPage from './pages/WishlistPage';
import ShoppingCartPage from './pages/ShoppingCartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginSignupPage from './pages/LoginSignupPage';
import ProfileOrdersPage from './pages/ProfileOrdersPage';
import FallingSneakers from './components/FallingSneakers.jsx';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname]);

  return null;
}

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
    dispatch(fetchCart());
    dispatch(fetchWishlist());
    dispatch(fetchCoupons());
    dispatch(fetchUserData());

    const handleUnauthorized = () => {
      dispatch(logout());
    };
    window.addEventListener('sneakerx:user-unauthorized', handleUnauthorized);
    return () =>
      window.removeEventListener('sneakerx:user-unauthorized', handleUnauthorized);
  }, [dispatch]);

  return (
    <BrowserRouter>
      <ScrollManager />
      <FallingSneakers />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/limited-edition" element={<LimitedEditionPage />} />
        <Route path="/shop" element={<ShopCatalogPage />} />
        <Route path="/product" element={<ProductDetailsPage />} />
        <Route path="/product/:id" element={<ProductDetailsPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/cart" element={<ShoppingCartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/auth" element={<LoginSignupPage />} />
        <Route path="/profile" element={<ProfileOrdersPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
