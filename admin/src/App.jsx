import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchCategories, fetchProducts } from './store/slices/catalogSlice.js';
import { adminLogout, fetchAdminData } from './store/slices/adminSlice.js';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminVaultPage from './pages/admin/AdminVaultPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminAddProductPage from './pages/admin/AdminAddProductPage';
import AdminInventoryPage from './pages/admin/AdminInventoryPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminActivitiesPage from './pages/admin/AdminActivitiesPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';
import AdminDiscountsPage from './pages/admin/AdminDiscountsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
    dispatch(fetchAdminData());

    const handleUnauthorized = () => {
      dispatch(adminLogout());
    };
    window.addEventListener('sneakerx:admin-unauthorized', handleUnauthorized);
    return () =>
      window.removeEventListener('sneakerx:admin-unauthorized', handleUnauthorized);
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AdminDashboardPage />} />
        <Route path="/vault" element={<AdminVaultPage />} />
        <Route path="/products" element={<AdminProductsPage />} />
        <Route path="/products/new" element={<AdminAddProductPage />} />
        <Route path="/products/edit/:id" element={<AdminAddProductPage />} />
        <Route path="/inventory" element={<AdminInventoryPage />} />
        <Route path="/orders" element={<AdminOrdersPage />} />
        <Route path="/customers" element={<AdminCustomersPage />} />
        <Route path="/activities" element={<AdminActivitiesPage />} />
        <Route path="/reviews" element={<AdminReviewsPage />} />
        <Route path="/discounts" element={<AdminDiscountsPage />} />
        <Route path="/analytics" element={<AdminAnalyticsPage />} />
        <Route path="/settings" element={<AdminSettingsPage />} />
        <Route path="/admin" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
