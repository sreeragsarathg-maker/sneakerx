import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import QuickViewModal from './QuickViewModal';
import SearchOverlay from './SearchOverlay';
import Toast from './Toast';

export default function Layout({
  children,
  footerVariant = 'compact',
  hideChrome = false,
}) {
  return (
    <div className="min-h-screen flex flex-col text-on-surface">
      {!hideChrome && <Navbar />}
      <div className="flex-1 flex flex-col">{children}</div>
      {!hideChrome && <Footer variant={footerVariant} />}
      <QuickViewModal />
      <SearchOverlay />
      <Toast />
    </div>
  );
}
