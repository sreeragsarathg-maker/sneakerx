import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  adminLogout,
  authenticateAdmin,
  fetchAdminData,
  selectAdmin,
  selectLowStockProducts,
} from '../../store/slices/adminSlice.js';
import {
  fetchProducts,
  selectAllProducts,
  selectLimitedEditionProducts,
} from '../../store/slices/catalogSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import Toast from '../Toast.jsx';

const RAW_USER_URL = String(import.meta.env.VITE_USER_URL || '')
  .trim()
  .replace(/\/+$/, '');
const USER_URL = RAW_USER_URL || (import.meta.env.DEV ? 'http://localhost:5173' : '');

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'space_dashboard', end: true },
  { to: '/vault', label: 'Limited Vault', icon: 'workspace_premium', end: true },
  { to: '/products', label: 'Products', icon: 'inventory_2', end: true },
  { to: '/products/new', label: 'Add Product', icon: 'add_circle', end: true },
  { to: '/inventory', label: 'Inventory', icon: 'warehouse', end: true },
  { to: '/orders', label: 'Orders', icon: 'receipt_long', end: true },
  { to: '/customers', label: 'Customers', icon: 'group', end: true },
  { to: '/activities', label: 'User Activities', icon: 'monitoring', end: true },
  { to: '/reviews', label: 'Reviews', icon: 'reviews', end: true },
  { to: '/discounts', label: 'Discounts', icon: 'sell', end: true },
  { to: '/analytics', label: 'Analytics', icon: 'query_stats', end: true },
  { to: '/settings', label: 'Settings', icon: 'tune', end: true },
];

/** Unified Dark Burgundy & Espresso Vault Lounge layout shell for all Admin pages. */
export default function AdminLayout({ title, subtitle, children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { settings, adminAuthenticated, status } = useSelector(selectAdmin);
  const products = useSelector(selectAllProducts);
  const vaultProducts = useSelector(selectLimitedEditionProducts);
  const lowStock = useSelector(selectLowStockProducts);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (adminAuthenticated && status === 'idle') {
      dispatch(fetchAdminData());
    }
  }, [adminAuthenticated, status, dispatch]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleRefresh = () => {
    dispatch(fetchProducts());
    dispatch(fetchAdminData());
    dispatch(showToast('Synced live store telemetry'));
  };

  const handleLogout = () => {
    dispatch(adminLogout());
    setEmailInput('');
    setPasswordInput('');
    setAuthError('');
    dispatch(showToast('Signed out of Admin Vault'));
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const admin = await dispatch(
        authenticateAdmin({ email: emailInput, password: passwordInput })
      ).unwrap();
      dispatch(showToast(`Signed in as ${admin?.name || settings.adminName}`));
    } catch (err) {
      setAuthError(err?.message || 'Invalid administrator email or password.');
    }
  };

  if (!adminAuthenticated) {
    return (
      <div className="admin-shell admin-grid-overlay min-h-screen flex items-center justify-center p-gutter-md">
        <div className="glass-panel rounded-none max-w-md w-full p-8 flex flex-col gap-6 border border-[#F3EBDD]/25 relative overflow-hidden">
          <div className="vault-crimson-glow absolute inset-0 pointer-events-none opacity-65" aria-hidden="true" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/images/sneakerx-logo-white.png"
                alt="SNEAKERX"
                className="h-11 w-auto object-contain shrink-0"
              />
              <span className="border border-[#F3EBDD]/30 bg-[#541C2A] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F3EBDD]">
                VAULT ADMIN
              </span>
            </div>
            {USER_URL ? (
              <a
                href={USER_URL}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D6CBBB] hover:text-[#F3EBDD] border-b border-transparent hover:border-[#F3EBDD]"
              >
                Storefront →
              </a>
            ) : null}
          </div>

          <div className="relative z-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D6CBBB]">
              SX // PRIVATE OPERATIONS CONSOLE
            </p>
            <h1 className="font-headline text-3xl text-[#F3EBDD] uppercase mt-1 tracking-wide">
              Vault Sign In
            </h1>
            <p className="font-body text-body-sm text-[#D6CBBB] mt-1">
              Sign in with your administrator credentials to access SNEAKERX vault &amp; store controls.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="relative z-10 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D6CBBB]">
                Admin Email
              </span>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter admin email"
                className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F]/90 px-3.5 py-2.5 font-body text-body-md text-[#F3EBDD] placeholder:text-[#D6CBBB]/35 focus:border-[#F3EBDD] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D6CBBB]">
                Password
              </span>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password"
                className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F]/90 px-3.5 py-2.5 font-mono text-body-md text-[#F3EBDD] placeholder:text-[#D6CBBB]/35 focus:border-[#F3EBDD] focus:outline-none"
              />
            </label>

            {authError && (
              <p className="border border-red-400/40 bg-[#541C2A]/60 px-3 py-2 font-mono text-xs text-red-200">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="rounded-none bg-[#F3EBDD] text-[#251B1D] py-3.5 font-mono text-xs font-bold uppercase tracking-[0.18em] border border-[#F3EBDD] hover:bg-white transition-colors"
            >
              Enter Vault Console
            </button>
          </form>
        </div>
        <Toast />
      </div>
    );
  }

  return (
    <div className="admin-shell admin-grid-overlay min-h-screen flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#0D0709]/80 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Left Obsidian & Crimson Sidebar (collapsible on mobile drawer and desktop rail) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen shrink-0 flex flex-col justify-between border-r border-[#F3EBDD]/15 bg-[#130C0E]/95 backdrop-blur-xl transition-all duration-300 ${
          desktopCollapsed ? 'w-72 lg:w-20' : 'w-72'
        } ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Logo Header */}
          <div
            className={`border-b border-[#F3EBDD]/15 flex items-center bg-[#180E11] ${
              desktopCollapsed ? 'px-5 py-5 lg:px-2 lg:py-4 lg:justify-center justify-between' : 'px-5 py-5 justify-between'
            }`}
          >
            <Link
              to="/"
              aria-label="SNEAKERX Admin Dashboard"
              className={`flex items-center gap-3 min-w-0 ${desktopCollapsed ? 'lg:hidden' : ''}`}
            >
              <img
                src="/images/sneakerx-logo-white.png"
                alt="SNEAKERX"
                className="h-10 sm:h-11 w-auto object-contain shrink-0"
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] px-2 py-0.5 bg-[#541C2A] border border-[#F3EBDD]/25 text-[#F3EBDD] shrink-0">
                VAULT OS
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setDesktopCollapsed((prev) => !prev)}
              aria-label={desktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={desktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex w-8 h-8 border border-[#F3EBDD]/20 bg-[#21171A] items-center justify-center text-[#D6CBBB] hover:text-[#F3EBDD] hover:border-[#F3EBDD] shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">
                {desktopCollapsed ? 'chevron_right' : 'chevron_left'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden w-9 h-9 border border-[#F3EBDD]/20 inline-flex items-center justify-center text-[#D6CBBB] hover:text-[#F3EBDD]"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav
            aria-label="Admin Navigation"
            className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={desktopCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center rounded-none border py-2.5 font-mono text-xs uppercase tracking-[0.12em] transition-all duration-150 ${
                    desktopCollapsed ? 'px-3.5 lg:px-0 lg:justify-center justify-between' : 'px-3.5 justify-between'
                  } ${
                    isActive
                      ? 'admin-sidebar-active'
                      : 'border-transparent text-[#D6CBBB]/80 hover:text-[#F3EBDD] hover:bg-[#541C2A]/25 hover:border-[#F3EBDD]/15'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <span
                        className={`material-symbols-outlined text-[19px] shrink-0 ${
                          isActive
                            ? 'text-[#F3EBDD]'
                            : 'text-[#D6CBBB]/65 group-hover:text-[#F3EBDD]'
                        }`}
                        style={
                          isActive ? { fontVariationSettings: "'FILL' 1" } : undefined
                        }
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className={desktopCollapsed ? 'lg:hidden' : ''}>{item.label}</span>
                    </span>

                    <span className={desktopCollapsed ? 'lg:hidden' : ''}>
                      {item.to === '/vault' && (
                        <span className="font-mono text-[10px] bg-[#541C2A] border border-[#F3EBDD]/30 px-2 py-0.5 text-[#F3EBDD] tabular-nums">
                          {vaultProducts.length}
                        </span>
                      )}

                      {item.to === '/products' && (
                        <span className="font-mono text-[10px] bg-[#251B1D] border border-[#F3EBDD]/15 px-2 py-0.5 text-[#D6CBBB] tabular-nums">
                          {products.length}
                        </span>
                      )}

                      {item.to === '/inventory' && lowStock.length > 0 && (
                        <span className="font-mono text-[10px] bg-[#541C2A]/85 border border-[#F6C48C]/45 px-2 py-0.5 text-[#F6C48C] tabular-nums">
                          {lowStock.length}
                        </span>
                      )}

                      {item.to === '/activities' && (
                        <span className="inline-block w-2 h-2 rounded-full bg-[#F3EBDD] admin-beacon" />
                      )}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Admin Profile & Logout */}
        <div className="p-3 border-t border-[#F3EBDD]/15 bg-[#110B0D] flex flex-col gap-2.5">
          <div
            className={`border border-[#F3EBDD]/15 bg-[#21171A]/85 p-2.5 flex items-center gap-3 ${
              desktopCollapsed ? 'lg:justify-center' : ''
            }`}
          >
            <div className="relative w-9 h-9 bg-gradient-to-br from-[#541C2A] to-[#251B1D] border border-[#F3EBDD]/35 flex items-center justify-center font-headline text-sm tracking-wide text-[#F3EBDD] shrink-0">
              {settings.adminName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#4ADE80] ring-2 ring-[#110B0D]" />
            </div>
            <div className={`min-w-0 flex-1 ${desktopCollapsed ? 'lg:hidden' : ''}`}>
              <p className="font-title text-sm text-[#F3EBDD] truncate">
                {settings.adminName}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#D6CBBB]/75 truncate">
                {settings.adminRole}
              </p>
            </div>
          </div>

          <div className={`grid gap-2 ${desktopCollapsed ? 'grid-cols-2 lg:grid-cols-1' : 'grid-cols-2'}`}>
            {USER_URL ? (
              <a
                href={USER_URL}
                title="Open Storefront"
                className="inline-flex items-center justify-center gap-1.5 border border-[#F3EBDD]/20 bg-[#21171A]/80 py-2 font-mono text-[11px] uppercase tracking-wider text-[#F3EBDD] hover:border-[#F3EBDD] hover:bg-[#541C2A]/45 transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  storefront
                </span>
                <span className={desktopCollapsed ? 'lg:hidden' : ''}>Store</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => dispatch(showToast('Set VITE_USER_URL to link storefront'))}
                title="Set VITE_USER_URL in environment variables"
                className="inline-flex items-center justify-center gap-1.5 border border-[#F3EBDD]/15 bg-[#21171A]/40 py-2 font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]/60"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  storefront
                </span>
                <span className={desktopCollapsed ? 'lg:hidden' : ''}>Store</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="inline-flex items-center justify-center gap-1.5 border border-[#9E3852]/50 bg-[#541C2A]/45 py-2 font-mono text-[11px] uppercase tracking-wider text-[#F3EBDD] hover:bg-[#541C2A] transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                logout
              </span>
              <span className={desktopCollapsed ? 'lg:hidden' : ''}>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Vault Command Header */}
        <header className="sticky top-0 z-30 border-b border-[#F3EBDD]/15 bg-[#140D0F]/85 backdrop-blur-xl">
          <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin sidebar"
                className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 border border-[#F3EBDD]/20 bg-[#21171A] inline-flex items-center justify-center text-[#F3EBDD] hover:border-[#F3EBDD] shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">menu</span>
              </button>
              <Link to="/" aria-label="SNEAKERX Admin" className="hidden min-[400px]:flex lg:hidden items-center shrink-0">
                <img
                  src="/images/sneakerx-logo-white.png"
                  alt="SNEAKERX"
                  className="h-8 w-auto object-contain"
                />
              </Link>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-headline text-xl min-[375px]:text-2xl sm:text-3xl text-[#F3EBDD] uppercase tracking-wide truncate">
                    {title}
                  </h1>
                  <span className="hidden md:inline-flex items-center gap-1.5 border border-[#F3EBDD]/25 bg-[#541C2A]/65 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F3EBDD] shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F3EBDD] admin-beacon" />
                    LIVE VAULT DB
                  </span>
                </div>
                {subtitle && (
                  <p className="hidden sm:block font-body text-xs sm:text-sm text-[#D6CBBB]/85 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                title="Refresh JSON Server telemetry"
                aria-label="Sync JSON Server telemetry"
                className="inline-flex items-center justify-center gap-1.5 border border-[#F3EBDD]/20 bg-[#21171A]/85 px-2.5 sm:px-3.5 h-9 sm:h-auto sm:py-2 font-mono text-[11px] uppercase tracking-wider text-[#F3EBDD] hover:border-[#F3EBDD] hover:bg-[#541C2A]/45 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  sync
                </span>
                <span className="hidden sm:inline">Sync</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/products/new')}
                aria-label="Add New Shoe"
                className="inline-flex items-center justify-center gap-1.5 bg-[#F3EBDD] text-[#251B1D] border border-[#F3EBDD] px-3 sm:px-4 h-9 sm:h-auto sm:py-2 font-mono text-[11px] uppercase font-bold tracking-[0.14em] vault-ivory-glow hover:bg-white transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  add
                </span>
                <span className="hidden sm:inline">Add Shoe</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </main>
      </div>

      <Toast />
    </div>
  );
}
