import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { selectAdmin } from '../../store/slices/adminSlice.js';

const TYPE_TABS = [
  { id: 'all', label: 'All Events' },
  { id: 'auth', label: 'Login & Logout' },
  { id: 'view', label: 'Product Views' },
  { id: 'cart_add', label: 'Add to Cart' },
  { id: 'wishlist', label: 'Wishlist' },
];

const BADGE_MAP = {
  login: {
    label: 'LOGIN',
    icon: 'login',
    cls: 'border-[#F3EBDD]/35 bg-[#541C2A]/75 text-[#F3EBDD]',
  },
  logout: {
    label: 'LOGOUT',
    icon: 'logout',
    cls: 'border-[#F3EBDD]/15 bg-[#1B1215] text-[#D6CBBB]',
  },
  view: {
    label: 'PRODUCT VIEW',
    icon: 'visibility',
    cls: 'border-[#F3EBDD]/20 bg-[#251B1D] text-[#D6CBBB]',
  },
  cart_add: {
    label: 'ADD TO CART',
    icon: 'add_shopping_cart',
    cls: 'border-[#F6C48C]/40 bg-[#541C2A]/50 text-[#F6C48C]',
  },
  wishlist_add: {
    label: 'WISHLIST SAVE',
    icon: 'favorite',
    cls: 'border-[#F3EBDD]/40 bg-[#541C2A] text-[#F3EBDD]',
  },
  wishlist_remove: {
    label: 'WISHLIST REMOVE',
    icon: 'heart_broken',
    cls: 'border-[#F3EBDD]/15 bg-[#1B1215] text-[#D6CBBB]/70',
  },
};

export default function AdminActivitiesPage() {
  const { activities } = useSelector(selectAdmin);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');

  const counts = useMemo(
    () => ({
      auth: activities.filter((a) => a.type === 'login' || a.type === 'logout').length,
      view: activities.filter((a) => a.type === 'view').length,
      cart_add: activities.filter((a) => a.type === 'cart_add').length,
      wishlist: activities.filter(
        (a) => a.type === 'wishlist_add' || a.type === 'wishlist_remove'
      ).length,
    }),
    [activities]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((a) => {
      if (tab === 'auth' && a.type !== 'login' && a.type !== 'logout') return false;
      if (tab === 'view' && a.type !== 'view') return false;
      if (tab === 'cart_add' && a.type !== 'cart_add') return false;
      if (
        tab === 'wishlist' &&
        a.type !== 'wishlist_add' &&
        a.type !== 'wishlist_remove'
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${a.userName} ${a.userEmail} ${a.detail} ${a.productName || ''} ${a.ip || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activities, tab, search]);

  return (
    <AdminLayout
      title="User Activities"
      subtitle="Live telemetry stream of member logins, logouts, product views, cart additions, and wishlist events."
    >
      <div className="flex flex-col gap-6">
        {/* Telemetry Summary Pills */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Login & Logout', value: counts.auth, accent: 'text-[#F3EBDD]' },
            { label: 'Product Views', value: counts.view, accent: 'text-[#D6CBBB]' },
            { label: 'Add-to-Cart Events', value: counts.cart_add, accent: 'text-[#F6C48C]' },
            { label: 'Wishlist Actions', value: counts.wishlist, accent: 'text-[#F3EBDD]' },
          ].map((stat) => (
            <div key={stat.label} className="glass-card rounded-none p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6CBBB]/70">
                {stat.label}
              </p>
              <p className={`font-headline text-3xl sm:text-4xl mt-1 tabular-nums ${stat.accent}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Filter Bar */}
        <section className="glass-panel rounded-none p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {TYPE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`border px-3.5 py-1.5 font-mono text-xs uppercase transition-all ${
                  tab === t.id
                    ? 'border-[#F3EBDD] bg-[#F3EBDD] text-[#251B1D] font-bold'
                    : 'border-[#F3EBDD]/15 bg-[#140D0F] text-[#D6CBBB] hover:border-[#F3EBDD]/40 hover:text-[#F3EBDD]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <span
              className="material-symbols-outlined text-[18px] text-[#D6CBBB]/55 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter user, shoe, or IP..."
              className="w-full rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] pl-10 pr-4 py-2 font-body text-sm text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
            />
          </div>
        </section>

        {/* Activity Timeline Feed */}
        <section className="glass-panel rounded-none p-5 sm:p-6 flex flex-col gap-3">
          {filtered.length === 0 ? (
            <p className="py-10 text-center font-body text-sm text-[#D6CBBB]/65">
              No user activities match your filter.
            </p>
          ) : (
            filtered.map((act) => {
              const badge = BADGE_MAP[act.type] || BADGE_MAP.view;
              return (
                <article
                  key={act.id}
                  className="border border-[#F3EBDD]/15 bg-[#181012]/90 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-[#F3EBDD]/45 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 border inline-flex items-center justify-center shrink-0 ${badge.cls}`}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {badge.icon}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-title text-sm text-[#F3EBDD]">
                          {act.userName}
                        </span>
                        <span className="font-mono text-[11px] text-[#D6CBBB]/60">
                          {act.userEmail}
                        </span>
                        <span
                          className={`border px-2 py-0.5 font-mono text-[9px] uppercase ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="font-body text-sm text-[#D6CBBB] mt-1">
                        {act.detail}
                      </p>
                    </div>
                  </div>

                  <div className="flex md:flex-col md:items-end justify-between gap-1 shrink-0 font-mono text-[11px] text-[#D6CBBB]/60">
                    <span>
                      {new Date(act.timestamp).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span>
                      {act.device} · {act.ip}
                    </span>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
