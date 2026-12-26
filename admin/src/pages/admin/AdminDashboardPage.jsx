import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import SalesChart from '../../components/admin/SalesChart.jsx';
import SneakerImage from '../../components/SneakerImage.jsx';
import {
  selectAdmin,
  selectAdminMetrics,
  selectLowStockProducts,
} from '../../store/slices/adminSlice.js';
import {
  selectAllProducts,
  selectLimitedEditionProducts,
} from '../../store/slices/catalogSlice.js';
import { formatINR } from '../../utils/formatters.js';
import {
  getCutoutImage,
  getPrimaryImage,
  getSellingPrice,
  getTotalStock,
} from '../../utils/productHelpers.js';

const ACTIVITY_META = {
  login: {
    icon: 'login',
    color: 'text-[#F3EBDD] bg-[#541C2A]/65 border-[#F3EBDD]/30',
  },
  logout: {
    icon: 'logout',
    color: 'text-[#D6CBBB] bg-[#1B1215] border-[#F3EBDD]/15',
  },
  view: {
    icon: 'visibility',
    color: 'text-[#D6CBBB] bg-[#251B1D] border-[#F3EBDD]/20',
  },
  cart_add: {
    icon: 'add_shopping_cart',
    color: 'text-[#F6C48C] bg-[#541C2A]/45 border-[#F6C48C]/35',
  },
  wishlist_add: {
    icon: 'favorite',
    color: 'text-[#F3EBDD] bg-[#541C2A] border-[#F3EBDD]/40',
  },
  wishlist_remove: {
    icon: 'heart_broken',
    color: 'text-[#D6CBBB]/70 bg-[#1B1215] border-[#F3EBDD]/15',
  },
};

const ORDER_BADGE_STYLE = {
  CONFIRMED: 'bg-[#541C2A]/75 text-[#F3EBDD] border-[#F3EBDD]/35',
  PACKED: 'bg-[#541C2A]/40 text-[#F6C48C] border-[#F6C48C]/40',
  'IN TRANSIT': 'bg-[#251B1D] text-[#D6CBBB] border-[#F3EBDD]/25',
  DELIVERED: 'bg-emerald-950/60 text-emerald-300 border-emerald-400/40',
  CANCELLED: 'bg-red-950/60 text-red-300 border-red-400/40',
};

export default function AdminDashboardPage() {
  const products = useSelector(selectAllProducts);
  const vaultProducts = useSelector(selectLimitedEditionProducts);
  const { orders, activities } = useSelector(selectAdmin);
  const metrics = useSelector(selectAdminMetrics);
  const lowStockRows = useSelector(selectLowStockProducts);

  const showcaseRotation = useMemo(() => {
    if (vaultProducts.length >= 5) return vaultProducts.slice(0, 5);
    const seen = new Set(vaultProducts.map((p) => String(p.id)));
    const extra = [...products]
      .filter((p) => !seen.has(String(p.id)))
      .sort(
        (a, b) =>
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          Number(b.unitsSold || 0) - Number(a.unitsSold || 0) ||
          getSellingPrice(b) - getSellingPrice(a)
      );
    return [...vaultProducts, ...extra].slice(0, 5);
  }, [vaultProducts, products]);

  const recentOrders = orders.slice(0, 5);
  const recentActivities = activities.slice(0, 6);

  const statCards = [
    {
      label: 'Total Revenue',
      value: formatINR(metrics.totalRevenue),
      meta: `${orders.length} live order(s) settled`,
      icon: 'payments',
      tone: 'ivory',
    },
    {
      label: 'Total Orders',
      value: metrics.totalOrders.toLocaleString('en-IN'),
      meta: `${orders.filter((o) => o.status !== 'DELIVERED').length} active dispatches`,
      icon: 'local_shipping',
      tone: 'crimson',
    },
    {
      label: 'Total Products',
      value: metrics.totalProducts,
      meta: `${vaultProducts.length} Vault · ${metrics.activeProducts} active catalog`,
      icon: 'footprint',
      tone: 'ivory',
    },
    {
      label: 'Total Customers',
      value: metrics.totalCustomers,
      meta: `${metrics.activeCustomers} verified accounts`,
      icon: 'group',
      tone: 'crimson',
    },
  ];

  return (
    <AdminLayout
      title="Executive Command"
      subtitle="Real-time SNEAKERX revenue, 100-SKU archive, Limited Vault drops & live member telemetry."
    >
      <div className="flex flex-col gap-6">
        {/* 4 KPI Stat Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
          {statCards.map((card) => {
            const isCrimson = card.tone === 'crimson';
            return (
              <article
                key={card.label}
                className={`relative overflow-hidden rounded-none p-5 glass-card ${
                  isCrimson ? 'glass-card-crimson' : ''
                }`}
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl ${
                    isCrimson ? 'bg-[#541C2A]/55' : 'bg-[#F3EBDD]/10'
                  }`}
                />
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D6CBBB]">
                      {card.label}
                    </p>
                    <p className="font-headline text-3xl sm:text-4xl text-[#F3EBDD] tabular-nums mt-2 tracking-wide">
                      {card.value}
                    </p>
                  </div>
                  <span
                    className={`w-11 h-11 border inline-flex items-center justify-center shrink-0 ${
                      isCrimson
                        ? 'border-[#F3EBDD]/30 bg-[#541C2A]/75 text-[#F3EBDD]'
                        : 'border-[#F3EBDD]/25 bg-[#1B1215] text-[#F3EBDD]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                      {card.icon}
                    </span>
                  </span>
                </div>
                <p
                  className={`relative font-mono text-xs mt-4 ${
                    isCrimson ? 'text-[#F6C48C]' : 'text-[#D6CBBB]'
                  }`}
                >
                  {card.meta}
                </p>
              </article>
            );
          })}
        </section>

        {/* Sales Performance Graph + Limited Vault Lineup */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          <div className="xl:col-span-8">
            <SalesChart />
          </div>

          <div className="xl:col-span-4 glass-panel rounded-none p-5 sm:p-6 flex flex-col gap-4 justify-between">
            <div className="flex items-center justify-between border-b border-[#F3EBDD]/15 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6CBBB]">
                  LIMITED EDITION VAULT
                </span>
                <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase mt-0.5 tracking-wide">
                  Vault Drop Lineup
                </h2>
              </div>
              <Link
                to="/vault"
                className="font-mono text-xs uppercase text-[#F3EBDD] border-b border-[#F3EBDD]/40 hover:border-[#F3EBDD]"
              >
                Vault ({vaultProducts.length}) →
              </Link>
            </div>

            <div className="flex flex-col gap-2.5 flex-1">
              {showcaseRotation.map((shoe, idx) => (
                <Link
                  key={shoe.id}
                  to={`/products/edit/${shoe.id}`}
                  className="group border border-[#F3EBDD]/15 bg-[#181012]/90 p-3 flex items-center gap-3 hover:border-[#F3EBDD]/55 hover:bg-[#541C2A]/25 transition-colors"
                >
                  <span
                    className={`font-mono text-xs font-bold w-6 text-center ${
                      idx === 0 ? 'text-[#F3EBDD]' : 'text-[#D6CBBB]/55'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="w-12 h-12 shrink-0 bg-[#251B1D] border border-[#F3EBDD]/10 p-1 flex items-center justify-center relative overflow-hidden">
                    <div className="vault-crimson-glow absolute inset-0 pointer-events-none" />
                    <SneakerImage
                      src={getCutoutImage(shoe)}
                      fallbackSrc={getPrimaryImage(shoe)}
                      alt={shoe.name}
                      brand={shoe.brand}
                      compact
                      className="relative z-10 w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="font-title text-sm text-[#F3EBDD] truncate group-hover:text-white">
                        {shoe.name}
                      </p>
                      {shoe.limitedEdition && (
                        <span className="px-1.5 py-0.5 bg-[#541C2A] border border-[#F3EBDD]/25 font-mono text-[9px] uppercase text-[#F3EBDD] shrink-0">
                          VAULT
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[11px] text-[#D6CBBB]/70">
                      {shoe.brand} · {getTotalStock(shoe)} in vault
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#F3EBDD] tabular-nums shrink-0">
                    {formatINR(getSellingPrice(shoe))}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Recent Orders Table + Low Stock Alerts */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Recent Orders Table */}
          <div className="xl:col-span-7 glass-panel rounded-none p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#F3EBDD]/15 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6CBBB]">
                  LIVE FULFILLMENT
                </span>
                <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase mt-0.5 tracking-wide">
                  Recent Orders
                </h2>
              </div>
              <Link
                to="/orders"
                className="font-mono text-xs uppercase text-[#F3EBDD] border-b border-[#F3EBDD]/40 hover:border-[#F3EBDD]"
              >
                Manage Orders →
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="border border-[#F3EBDD]/15 bg-[#160F11]/85 p-6 text-center text-sm text-[#D6CBBB]/75">
                No orders yet. Orders placed from the Storefront checkout appear here automatically.
              </div>
            ) : (
              <>
                <div className="sm:hidden flex flex-col gap-2.5">
                  {recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-[#F3EBDD]/15 bg-[#181012]/90 p-3.5 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-[#F3EBDD] font-bold">
                          #{order.id}
                        </span>
                        <span
                          className={`inline-flex items-center border px-2 py-0.5 font-mono text-[10px] uppercase ${
                            ORDER_BADGE_STYLE[order.status] ||
                            ORDER_BADGE_STYLE.CONFIRMED
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-title text-sm text-[#F3EBDD] truncate">
                            {order.customerName || 'Guest Collector'}
                          </p>
                          <p className="font-mono text-[11px] text-[#D6CBBB]/70 truncate">
                            {order.items?.[0]?.name || 'Sneaker'}
                            {order.items?.length > 1 ? ` +${order.items.length - 1}` : ''}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-bold text-[#F3EBDD] tabular-nums shrink-0">
                          {formatINR(order.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#F3EBDD]/15 font-mono text-[11px] uppercase text-[#D6CBBB]/70">
                        <th className="py-2.5 pr-4">Order ID</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Items</th>
                        <th className="py-2.5 pr-4">Amount</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3EBDD]/[0.08] font-body text-sm">
                      {recentOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-[#541C2A]/15">
                          <td className="py-3 pr-4 font-mono text-xs text-[#F3EBDD] font-bold">
                            #{order.id}
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-title text-[#F3EBDD]">
                              {order.customerName || 'Guest Collector'}
                            </p>
                            <p className="text-xs text-[#D6CBBB]/60">{order.date}</p>
                          </td>
                          <td className="py-3 pr-4 text-[#D6CBBB]">
                            {order.items?.[0]?.name || 'Sneaker'}
                            {order.items?.length > 1
                              ? ` +${order.items.length - 1}`
                              : ''}
                          </td>
                          <td className="py-3 pr-4 font-mono text-[#F3EBDD] tabular-nums">
                            {formatINR(order.total)}
                          </td>
                          <td className="py-3">
                            <span
                              className={`inline-flex items-center border px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                                ORDER_BADGE_STYLE[order.status] ||
                                ORDER_BADGE_STYLE.CONFIRMED
                              }`}
                            >
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          {/* Low-Stock Alerts */}
          <div className="xl:col-span-5 glass-panel rounded-none p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#F3EBDD]/15 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F6C48C]">
                  ALLOCATION WATCH
                </span>
                <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase mt-0.5 tracking-wide">
                  Low-Stock Alerts ({lowStockRows.length})
                </h2>
              </div>
              <Link
                to="/inventory"
                className="font-mono text-xs uppercase text-[#F6C48C] border-b border-[#F6C48C]/40 hover:border-[#F6C48C]"
              >
                Restock →
              </Link>
            </div>

            <div className="flex flex-col gap-2.5 max-h-80 overflow-y-auto pr-1">
              {lowStockRows.slice(0, 6).map(({ product, totalStock }) => (
                <div
                  key={product.id}
                  className="border border-[#F6C48C]/25 bg-[#541C2A]/25 p-3 flex items-center gap-3"
                >
                  <div className="w-11 h-11 shrink-0 bg-[#1B1215] border border-[#F3EBDD]/15 p-1 flex items-center justify-center">
                    <SneakerImage
                      src={getCutoutImage(product)}
                      fallbackSrc={getPrimaryImage(product)}
                      alt={product.name}
                      brand={product.brand}
                      compact
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-title text-sm text-[#F3EBDD] truncate">
                      {product.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#F6C48C] truncate">
                      {product.brand} · {product.category}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#F3EBDD] shrink-0 tabular-nums">
                    {totalStock} left
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Recent Customer Activities */}
        <section className="glass-panel rounded-none p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-[#F3EBDD]/15 pb-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6CBBB]">
                STREAMING EVENTS
              </span>
              <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase mt-0.5 tracking-wide">
                Recent Customer Activities
              </h2>
            </div>
            <Link
              to="/activities"
              className="font-mono text-xs uppercase text-[#F3EBDD] border-b border-[#F3EBDD]/40 hover:border-[#F3EBDD]"
            >
              Full Activity Log →
            </Link>
          </div>

          {recentActivities.length === 0 ? (
            <div className="border border-[#F3EBDD]/15 bg-[#160F11]/85 p-6 text-center text-sm text-[#D6CBBB]/75">
              No activities logged yet. Sign in, view shoes, add to bag, or save to wishlist on the Storefront to stream live events here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {recentActivities.map((act) => {
                const meta = ACTIVITY_META[act.type] || ACTIVITY_META.view;
                return (
                  <div
                    key={act.id}
                    className="border border-[#F3EBDD]/15 bg-[#181012]/90 p-3.5 flex items-start gap-3 hover:border-[#F3EBDD]/40 transition-colors"
                  >
                    <span
                      className={`w-9 h-9 border inline-flex items-center justify-center shrink-0 ${meta.color}`}
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {meta.icon}
                      </span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-title text-sm text-[#F3EBDD] truncate">
                          {act.userName}
                        </p>
                        <span className="font-mono text-[10px] text-[#D6CBBB]/60 shrink-0">
                          {new Date(act.timestamp).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="font-body text-xs text-[#D6CBBB] mt-0.5">
                        {act.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
